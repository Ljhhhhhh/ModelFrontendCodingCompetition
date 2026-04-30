export const copy = {
  header: {
    appName: "AI Project Command Center",
    projectName: "Orion AI Launch",
    save: "Save",
    exportJson: "Export JSON",
    importJson: "Import JSON",
    reset: "Reset",
    newTask: "New Task",
    themeLight: "Light",
    themeDark: "Dark",
    loading: "Loading workspace",
    saving: "Saving",
    saved: "Saved"
  },
  stats: {
    totalTasks: "Total tasks",
    doneTasks: "Done",
    inProgressTasks: "In progress",
    urgentTasks: "Urgent",
    riskTasks: "Risk tasks",
    healthScore: "Health score"
  },
  filters: {
    search: "Search tasks",
    status: "Status",
    priority: "Priority",
    assignee: "Assignee",
    risk: "Risk",
    tag: "Tag",
    sort: "Sort",
    clear: "Clear filters",
    all: "All"
  },
  sort: {
    dueDateAsc: "Due date",
    priorityDesc: "Priority",
    progressDesc: "Progress",
    riskDesc: "Risk",
    createdDesc: "Created"
  },
  charts: {
    status: "Status distribution",
    priority: "Priority mix",
    workload: "Member workload"
  },
  details: {
    title: "Task details",
    noSelectionTitle: "No task selected",
    noSelectionBody: "Select a task card or create a new one to edit details.",
    description: "Description",
    status: "Status",
    priority: "Priority",
    assignee: "Assignee",
    tags: "Tags",
    dueDate: "Due date",
    estimateHours: "Estimate hours",
    progress: "Progress",
    riskLevel: "Risk level",
    saveChanges: "Save Changes",
    cancel: "Cancel",
    resetForm: "Reset Form",
    delete: "Delete",
    submitting: "Saving changes"
  },
  toast: {
    saveSuccess: "Workspace saved",
    saveError: "Workspace save failed",
    importSuccess: "Workspace imported",
    importError: "Import failed",
    exportSuccess: "Workspace exported",
    resetSuccess: "Workspace reset",
    taskSaved: "Task changes saved",
    taskDeleted: "Task deleted",
    validationError: "Fix field errors before saving",
    loadFallback: "Loaded default workspace after a recoverable error"
  },
  dialog: {
    deleteTitle: "Delete task",
    deleteMessage: "This task will be removed from the workspace.",
    resetTitle: "Reset workspace",
    resetMessage: "Default tasks and logs will replace the current workspace.",
    discardTitle: "Discard unsaved changes",
    discardMessage: "Your current draft has unsaved changes.",
    importTitle: "Replace workspace",
    importMessage: "The imported workspace will replace current tasks and logs.",
    confirm: "Confirm",
    cancel: "Cancel"
  },
  empty: {
    title: "No tasks match",
    body: "Adjust filters or clear them to restore the board.",
    charts: "No chart data available",
    board: "No tasks in this column"
  },
  states: {
    loadingTitle: "Loading command center",
    loadingBody: "Restoring local workspace before fetching default data.",
    errorTitle: "Workspace load issue",
    retry: "Retry",
    fileTooLarge: "JSON file must be 1MB or smaller.",
    invalidJson: "Selected file is not valid JSON."
  },
  validation: {
    titleRequired: "Title is required.",
    titleTooLong: "Title must be 80 characters or fewer.",
    descriptionTooLong: "Description must be 500 characters or fewer.",
    progressRange: "Progress must be between 0 and 100.",
    estimateRange: "Estimate must be between 0 and 200 hours.",
    assigneeInvalid: "Choose a valid assignee.",
    dueDateInvalid: "Use a valid date.",
    tagsTooMany: "Use 6 tags or fewer.",
    tagTooLong: "Each tag must be 20 characters or fewer."
  }
};
