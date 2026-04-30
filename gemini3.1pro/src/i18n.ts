export const i18n = {
  header: {
    title: "AI Project Command Center",
    subtitle: "Orion AI Launch",
    save: "Save",
    export: "Export JSON",
    import: "Import JSON",
    reset: "Reset Data"
  },
  stats: {
    total: "Total Tasks",
    health: "Health Score",
    urgent: "Urgent",
    atRisk: "At Risk / Blocked",
    progress: "Avg Progress",
    dueSoon: "Due Soon (7 Days)"
  },
  filters: {
    searchPlaceholder: "Search tasks...",
    status: "All Statuses",
    priority: "All Priorities",
    member: "All Members",
    risk: "All Risks",
    clear: "Clear Filters",
    sortOptions: {
      dueDateAsc: "Due Date (Asc)",
      priorityDesc: "Priority (Desc)",
      progressDesc: "Progress (Desc)",
      riskDesc: "Risk (Desc)",
      createdDesc: "Created (Desc)"
    }
  },
  charts: {
    status: "Task Status Distribution",
    priority: "Task Priority Breakdown",
    workload: "Member Workload"
  },
  taskDetails: {
    title: "Title",
    description: "Description",
    status: "Status",
    priority: "Priority",
    assignee: "Assignee",
    tags: "Tags (Comma separated)",
    dueDate: "Due Date",
    estimate: "Estimate (Hours)",
    progress: "Progress (%)",
    risk: "Risk Level",
    saveChanges: "Save Changes",
    cancel: "Cancel",
    resetForm: "Reset Form"
  },
  toast: {
    saveSuccess: "Workspace saved successfully",
    saveError: "Failed to save workspace",
    importSuccess: "Data imported successfully",
    importError: "Failed to import data: invalid format",
    exportSuccess: "Data exported successfully",
    resetSuccess: "Workspace reset to default",
    taskCreated: "Task created successfully",
    taskDeleted: "Task deleted successfully",
    taskUpdated: "Task updated successfully",
    loadError: "Failed to load initial data. Retrying or fallback..."
  },
  confirmDialog: {
    deleteTitle: "Delete Task",
    deleteMessage: "Are you sure you want to delete this task? This action cannot be undone.",
    resetTitle: "Reset Data",
    resetMessage: "Are you sure you want to reset all data to default? This will wipe your current changes.",
    discardTitle: "Discard Changes",
    discardMessage: "You have unsaved changes. Are you sure you want to discard them?",
    importTitle: "Import Data",
    importMessage: "Importing new data will overwrite current tasks. Proceed?",
    confirm: "Confirm",
    cancel: "Cancel"
  },
  emptyState: {
    noTasks: "No tasks found",
    noTasksDesc: "Try adjusting your filters or creating a new task.",
    selectTask: "Select a Task",
    selectTaskDesc: "Click a task card on the Kanban board to view or edit details."
  },
  status: {
    loading: "Loading Workspace...",
    error: "Error loading workspace.",
    retry: "Retry"
  },
  validation: {
    titleRequired: "Title is required",
    titleTooLong: "Title must be at most 80 characters",
    descriptionTooLong: "Description must be at most 500 characters",
    progressRange: "Progress must be between 0 and 100",
    estimateRange: "Estimate hours must be between 0 and 200",
    invalidAssignee: "Assignee is invalid",
    invalidDate: "Due date must be a valid date",
    tooManyTags: "Maximum 6 tags allowed",
    tagTooLong: "Each tag must be at most 20 characters"
  }
};
