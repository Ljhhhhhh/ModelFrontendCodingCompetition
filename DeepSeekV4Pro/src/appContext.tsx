import React, {
  createContext,
  useContext,
  useReducer,
  useEffect,
  useCallback,
  useMemo,
} from "react";
import type { AppState, Action, WorkspacePayload } from "./types";
import { reducer, createInitialState } from "./reducer";
import { saveState, loadState, applyThemeToDOM } from "./storage";
import { fetchInitialWorkspace, saveWorkspace } from "./mockApi";
import { DEFAULT_WORKSPACE_PAYLOAD } from "./data";

type AppContextType = {
  state: AppState;
  dispatch: React.Dispatch<Action>;
};

const AppContext = createContext<AppContextType | null>(null);

export function useAppState() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useAppState must be used within AppProvider");
  return ctx;
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, createInitialState);

  useEffect(() => {
    applyThemeToDOM(state.theme);
  }, [state.theme]);

  const bootstrap = useCallback(async () => {
    dispatch({ type: "loadStart" });
    try {
      const local = loadState();
      if (local) {
        dispatch({ type: "loadSuccess", payload: local });
        return;
      }
      const apiData = await fetchInitialWorkspace();
      dispatch({ type: "loadSuccess", payload: apiData });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Unknown error";
      dispatch({ type: "loadError", payload: msg });
      dispatch({ type: "loadSuccess", payload: DEFAULT_WORKSPACE_PAYLOAD });
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const ctxValue = useMemo(() => ({ state, dispatch }), [state]);

  return <AppContext.Provider value={ctxValue}>{children}</AppContext.Provider>;
}

export function useWorkspaceSave() {
  const { state, dispatch } = useAppState();

  const handleSave = useCallback(async () => {
    const payload: WorkspacePayload = {
      version: 1,
      tasks: state.tasks,
      logs: state.logs,
      theme: state.theme,
    };
    dispatch({ type: "saveStart" });
    try {
      const result = await saveWorkspace(payload);
      saveState(payload);
      dispatch({ type: "saveSuccess", payload: result });
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Save failed";
      dispatch({ type: "saveError", payload: msg });
    }
  }, [state.tasks, state.logs, state.theme, dispatch]);

  return { handleSave, saveStatus: state.saveStatus };
}

export function useTheme() {
  const { state, dispatch } = useAppState();
  const toggleTheme = useCallback(() => {
    const next = state.theme === "light" ? "dark" : "light";
    dispatch({ type: "setTheme", payload: next });
  }, [state.theme, dispatch]);
  return { theme: state.theme, toggleTheme };
}
