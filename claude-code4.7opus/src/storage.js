import { validateWorkspacePayload } from "./validation";
const STORAGE_KEY = "ai-project-command-center-state-v1";
function getStorage() {
    try {
        if (typeof globalThis === "undefined")
            return null;
        const w = globalThis;
        return w.localStorage ?? null;
    }
    catch {
        return null;
    }
}
export function saveState(payload) {
    const storage = getStorage();
    if (!storage)
        return;
    const validated = validateWorkspacePayload(payload);
    if (!validated.ok)
        return;
    try {
        storage.setItem(STORAGE_KEY, JSON.stringify(validated.payload));
    }
    catch {
        // ignore storage failures (quota, private mode, etc.)
    }
}
export function loadState() {
    const storage = getStorage();
    if (!storage)
        return null;
    let raw = null;
    try {
        raw = storage.getItem(STORAGE_KEY);
    }
    catch {
        return null;
    }
    if (raw === null)
        return null;
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch {
        return null;
    }
    const result = validateWorkspacePayload(parsed);
    if (!result.ok)
        return null;
    return result.payload;
}
export function clearState() {
    const storage = getStorage();
    if (!storage)
        return;
    try {
        storage.removeItem(STORAGE_KEY);
    }
    catch {
        // ignore
    }
}
export const __STORAGE_KEY__ = STORAGE_KEY;
