export const t = {
    app: {
        productName: "AI Project Command Center",
        projectName: "Orion AI Launch"
    },
    header: {
        save: "Save",
        saving: "Saving…",
        saved: "Saved",
        saveFailed: "Save failed",
        export: "Export JSON",
        import: "Import JSON",
        reset: "Reset",
        newTask: "New Task",
        themeLight: "Light theme",
        themeDark: "Dark theme",
        toggleTheme: "Toggle theme",
        statusIdle: "Workspace ready",
        statusLoading: "Loading workspace…",
        statusError: "Failed to load workspace"
    },
    stats: {
        total: "Total Tasks",
        done: "Completed",
        inProgress: "In Progress",
        urgent: "Urgent",
        risk: "At Risk / Blocked",
        health: "Health Score",
        averageProgress: "Avg Progress",
        dueSoon: "Due in 7d"
    },
    filters: {
        title: "Filters",
        search: "Search tasks…",
        status: "Status",
        priority: "Priority",
        assignee: "Assignee",
        risk: "Risk",
        tag: "Tag",
        sort: "Sort",
        clear: "Clear filters",
        all: "All",
        sortDueDateAsc: "Due date ↑",
        sortPriorityDesc: "Priority ↓",
        sortProgressDesc: "Progress ↓",
        sortRiskDesc: "Risk ↓",
        sortCreatedDesc: "Newest first"
    },
    charts: {
        statusDistribution: "Status distribution",
        priorityDistribution: "Priority mix",
        memberLoad: "Workload by member",
        empty: "No tasks match the current filters",
        summary: "Chart summary"
    },
    health: {
        title: "Project Health",
        summaryPrefix: "Project health is",
        sceneAria: "3D project health visualization with a central core, orbiting risk nodes, and pulsing rings"
    },
    kanban: {
        title: "Kanban Board",
        columnTaskCount: (n) => `${n} task${n === 1 ? "" : "s"}`,
        empty: "No tasks in this column"
    },
    details: {
        title: "Task Details",
        selectPrompt: "Select a task to view and edit its details.",
        saveChanges: "Save Changes",
        cancel: "Cancel",
        reset: "Reset Form",
        deleteTask: "Delete Task",
        unsaved: "Unsaved changes",
        noChanges: "No changes",
        fields: {
            title: "Title",
            description: "Description",
            status: "Status",
            priority: "Priority",
            assignee: "Assignee",
            tags: "Tags (comma separated)",
            dueDate: "Due date",
            estimateHours: "Estimate (hours)",
            progress: "Progress (%)",
            riskLevel: "Risk level"
        }
    },
    toast: {
        workspaceSaved: "Workspace saved successfully",
        workspaceSaveFailed: "Could not save workspace",
        importSuccess: "Workspace imported successfully",
        importFailed: "Import failed",
        importTooLarge: "Import file is too large (max 1MB)",
        exportSuccess: "Workspace exported",
        resetDone: "Workspace reset to defaults",
        taskCreated: "Task created",
        taskDeleted: "Task deleted",
        taskUpdated: "Task updated",
        formInvalid: "Please fix the highlighted fields",
        loadFailed: "Could not load remote workspace, using fallback data"
    },
    confirm: {
        deleteTitle: "Delete this task?",
        deleteMessage: "This will remove the task from your workspace.",
        resetTitle: "Reset workspace?",
        resetMessage: "This will restore the default tasks and logs. Theme will be kept.",
        discardTitle: "Discard unsaved changes?",
        discardMessage: "You have unsaved edits in the current task. Switching tasks will discard them.",
        importTitle: "Replace current workspace?",
        importMessage: "Importing this file will replace all tasks and logs.",
        confirm: "Confirm",
        cancel: "Cancel"
    },
    empty: {
        noTasks: "No tasks yet — create your first one.",
        noFilteredTasks: "No tasks match the current filters.",
        noLogs: "No activity yet."
    },
    retry: "Retry",
    errors: {
        requiredTitle: "Title is required",
        titleTooLong: "Title must be 80 characters or fewer",
        descriptionTooLong: "Description must be 500 characters or fewer",
        progressRange: "Progress must be between 0 and 100",
        estimateRange: "Estimate must be between 0 and 200 hours",
        invalidAssignee: "Assignee is not a known member",
        invalidDate: "Due date is not a valid date",
        tooManyTags: "Use 6 tags or fewer",
        tagTooLong: "Each tag must be 20 characters or fewer"
    }
};
