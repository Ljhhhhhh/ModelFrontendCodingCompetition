export const i18n = {
  header: {
    title: "AI Project Command Center",
    project: "Orion AI Launch",
    save: "Save",
    export: "Export",
    import: "Import",
    reset: "Reset",
    themeToggle: "Toggle theme"
  },
  stats: {
    totalTasks: "Total Tasks",
    doneTasks: "Done",
    inProgress: "In Progress",
    urgentTasks: "Urgent",
    atRisk: "At Risk",
    healthScore: "Health Score",
    dueSoon: "Due Soon",
    averageProgress: "Avg Progress"
  },
  filters: {
    search: "Search tasks...",
    status: "Status",
    priority: "Priority",
    assignee: "Assignee",
    risk: "Risk",
    tag: "Tag",
    sort: "Sort",
    clearFilters: "Clear Filters",
    all: "All"
  },
  charts: {
    statusDistribution: "Status Distribution",
    priorityDistribution: "Priority Distribution",
    memberWorkload: "Member Workload"
  },
  taskDetails: {
    title: "Task Details",
    newTask: "New Task",
    titleLabel: "Title",
    descriptionLabel: "Description",
    statusLabel: "Status",
    priorityLabel: "Priority",
    assigneeLabel: "Assignee",
    tagsLabel: "Tags",
    dueDateLabel: "Due Date",
    estimateHoursLabel: "Estimated Hours",
    progressLabel: "Progress",
    riskLevelLabel: "Risk Level",
    saveChanges: "Save Changes",
    cancel: "Cancel",
    delete: "Delete",
    reset: "Reset Field"
  },
  kanban: {
    backlog: "Backlog",
    todo: "To Do",
    inProgress: "In Progress",
    review: "Review",
    done: "Done",
    newTask: "New Task"
  },
  activity: {
    title: "Activity Log",
    empty: "No recent activity"
  },
  toast: {
    saveSuccess: "Workspace saved successfully",
    saveError: "Failed to save workspace",
    importSuccess: "Workspace imported successfully",
    importError: "Failed to import workspace",
    exportSuccess: "Workspace exported successfully",
    exportError: "Failed to export workspace",
    deleteSuccess: "Task deleted successfully",
    deleteError: "Failed to delete task",
    createSuccess: "Task created successfully",
    createError: "Failed to create task",
    updateSuccess: "Task updated successfully",
    updateError: "Failed to update task",
    resetSuccess: "Workspace reset to defaults",
    invalidJson: "Invalid JSON file",
    fileTooLarge: "File size exceeds 1MB"
  },
  confirm: {
    deleteTitle: "Delete Task",
    deleteMessage: "Are you sure you want to delete this task? This action cannot be undone.",
    resetTitle: "Reset Workspace",
    resetMessage: "Are you sure you want to reset to default data? This will replace all current data.",
    discardTitle: "Discard Changes",
    discardMessage: "You have unsaved changes. Are you sure you want to discard them?",
    importTitle: "Import Workspace",
    importMessage: "This will replace all current data with the imported workspace. Continue?",
    confirm: "Confirm",
    cancel: "Cancel"
  },
  empty: {
    noTasks: "No tasks found",
    noResults: "No tasks match your filters",
    tryAdjusting: "Try adjusting your search or filter criteria"
  },
  loading: {
    dashboard: "Loading dashboard...",
    retry: "Retry"
  },
  errors: {
    loadFailed: "Failed to load workspace",
    saveFailed: "Failed to save workspace",
    importFailed: "Failed to import workspace"
  },
  validation: {
    titleRequired: "Title is required",
    titleTooLong: "Title must be 80 characters or less",
    descriptionTooLong: "Description must be 500 characters or less",
    progressRange: "Progress must be between 0 and 100",
    estimateHoursRange: "Estimated hours must be between 0 and 200",
    invalidAssignee: "Invalid assignee",
    invalidDueDate: "Invalid due date",
    tagsTooMany: "Maximum 6 tags allowed",
    tagTooLong: "Each tag must be 20 characters or less"
  },
  health3d: {
    title: "Project Health",
    score: "Health Score",
    tasks: "Tasks",
    healthy: "Healthy",
    needsAttention: "Needs Attention",
    atRisk: "At Risk"
  }
};

export type I18n = typeof i18n;