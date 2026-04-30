export const CURRENT_DATE = "2026-01-15";
export const members = [
    { id: "m1", name: "Ada Chen", role: "PM" },
    { id: "m2", name: "Lin Xu", role: "Frontend" },
    { id: "m3", name: "Maya Rao", role: "ML Engineer" },
    { id: "m4", name: "Noah Kim", role: "Designer" }
];
export const statuses = [
    "Backlog",
    "Todo",
    "In Progress",
    "Review",
    "Done"
];
export const priorities = [
    "Low",
    "Medium",
    "High",
    "Urgent"
];
export const riskLevels = [
    "Normal",
    "At Risk",
    "Blocked"
];
export const initialTasks = [
    {
        id: "t1",
        title: "Define launch success metrics",
        description: "Align product, growth, and AI quality metrics for the Orion launch.",
        status: "Done",
        priority: "High",
        assigneeId: "m1",
        tags: ["strategy", "metrics"],
        dueDate: "2026-01-08",
        estimateHours: 6,
        progress: 100,
        riskLevel: "Normal",
        createdAt: "2026-01-01T09:00:00.000Z",
        updatedAt: "2026-01-08T18:00:00.000Z"
    },
    {
        id: "t2",
        title: "Prototype AI prompt workspace",
        description: "Build the first interactive workflow for prompt creation and review.",
        status: "In Progress",
        priority: "Urgent",
        assigneeId: "m2",
        tags: ["frontend", "ai"],
        dueDate: "2026-01-16",
        estimateHours: 18,
        progress: 65,
        riskLevel: "At Risk",
        createdAt: "2026-01-02T10:00:00.000Z",
        updatedAt: "2026-01-12T12:00:00.000Z"
    },
    {
        id: "t3",
        title: "Design model evaluation panel",
        description: "Create UI for comparing generated outputs, scores, and review notes.",
        status: "Review",
        priority: "High",
        assigneeId: "m4",
        tags: ["design", "evaluation"],
        dueDate: "2026-01-14",
        estimateHours: 12,
        progress: 85,
        riskLevel: "Normal",
        createdAt: "2026-01-03T08:30:00.000Z",
        updatedAt: "2026-01-13T16:00:00.000Z"
    },
    {
        id: "t4",
        title: "Implement usage analytics chart",
        description: "Visualize weekly active users, task completion, and risk changes.",
        status: "Todo",
        priority: "Medium",
        assigneeId: "m2",
        tags: ["chart", "analytics"],
        dueDate: "2026-01-20",
        estimateHours: 10,
        progress: 0,
        riskLevel: "Normal",
        createdAt: "2026-01-04T11:00:00.000Z",
        updatedAt: "2026-01-04T11:00:00.000Z"
    },
    {
        id: "t5",
        title: "Create onboarding empty states",
        description: "Design and implement helpful empty states for first-time users.",
        status: "Backlog",
        priority: "Low",
        assigneeId: "m4",
        tags: ["ux", "onboarding"],
        dueDate: "2026-01-28",
        estimateHours: 8,
        progress: 0,
        riskLevel: "Normal",
        createdAt: "2026-01-05T12:00:00.000Z",
        updatedAt: "2026-01-05T12:00:00.000Z"
    },
    {
        id: "t6",
        title: "Add JSON import validation",
        description: "Validate imported workspace data before replacing current state.",
        status: "In Progress",
        priority: "High",
        assigneeId: "m3",
        tags: ["data", "validation"],
        dueDate: "2026-01-15",
        estimateHours: 9,
        progress: 50,
        riskLevel: "Blocked",
        createdAt: "2026-01-06T14:00:00.000Z",
        updatedAt: "2026-01-14T10:00:00.000Z"
    },
    {
        id: "t7",
        title: "Tune AI summary quality checks",
        description: "Improve automatic review signals for AI-generated project summaries.",
        status: "Todo",
        priority: "Urgent",
        assigneeId: "m3",
        tags: ["ai", "quality"],
        dueDate: "2026-01-17",
        estimateHours: 14,
        progress: 10,
        riskLevel: "At Risk",
        createdAt: "2026-01-07T09:30:00.000Z",
        updatedAt: "2026-01-12T15:00:00.000Z"
    },
    {
        id: "t8",
        title: "Polish command center microinteractions",
        description: "Add subtle motion for cards, dialogs, filters, and toast feedback.",
        status: "Review",
        priority: "Medium",
        assigneeId: "m4",
        tags: ["motion", "ui"],
        dueDate: "2026-01-19",
        estimateHours: 7,
        progress: 75,
        riskLevel: "Normal",
        createdAt: "2026-01-08T13:00:00.000Z",
        updatedAt: "2026-01-14T09:30:00.000Z"
    },
    {
        id: "t9",
        title: "Prepare launch readiness checklist",
        description: "Collect final tasks, risks, and owner confirmations before launch.",
        status: "Backlog",
        priority: "High",
        assigneeId: "m1",
        tags: ["launch", "ops"],
        dueDate: "2026-01-22",
        estimateHours: 5,
        progress: 0,
        riskLevel: "Normal",
        createdAt: "2026-01-09T10:00:00.000Z",
        updatedAt: "2026-01-09T10:00:00.000Z"
    },
    {
        id: "t10",
        title: "Fix dashboard keyboard shortcuts",
        description: "Ensure shortcuts do not break typing inside inputs and textareas.",
        status: "Done",
        priority: "Medium",
        assigneeId: "m2",
        tags: ["accessibility", "keyboard"],
        dueDate: "2026-01-10",
        estimateHours: 4,
        progress: 100,
        riskLevel: "Normal",
        createdAt: "2026-01-02T15:00:00.000Z",
        updatedAt: "2026-01-10T17:00:00.000Z"
    }
];
export const initialLogs = [
    {
        id: "l1",
        type: "create",
        message: "Created launch readiness workspace",
        taskTitle: "Orion AI Launch",
        timestamp: "2026-01-01T09:00:00.000Z"
    },
    {
        id: "l2",
        type: "update",
        message: "Updated model evaluation panel design",
        taskTitle: "Design model evaluation panel",
        timestamp: "2026-01-13T16:00:00.000Z"
    },
    {
        id: "l3",
        type: "status",
        message: "Moved keyboard shortcuts task to Done",
        taskTitle: "Fix dashboard keyboard shortcuts",
        timestamp: "2026-01-10T17:00:00.000Z"
    }
];
export function buildDefaultWorkspace() {
    return {
        version: 1,
        tasks: initialTasks.map((t) => ({ ...t, tags: [...t.tags] })),
        logs: initialLogs.map((l) => ({ ...l })),
        theme: "light"
    };
}
