import { Task, Member, TaskFormField } from "./types";
import { i18n } from "./i18n";

export function validateTaskDraft(
  draft: Task,
  members: Member[]
): Partial<Record<TaskFormField, string>> {
  const errors: Partial<Record<TaskFormField, string>> = {};

  if (!draft.title || draft.title.trim() === "") {
    errors.title = i18n.validation.titleRequired;
  } else if (draft.title.length > 80) {
    errors.title = i18n.validation.titleTooLong;
  }

  if (draft.description && draft.description.length > 500) {
    errors.description = i18n.validation.descriptionTooLong;
  }

  if (typeof draft.progress !== 'number' || isNaN(draft.progress) || draft.progress < 0 || draft.progress > 100) {
    errors.progress = i18n.validation.progressRange;
  }

  if (typeof draft.estimateHours !== 'number' || isNaN(draft.estimateHours) || draft.estimateHours < 0 || draft.estimateHours > 200) {
    errors.estimateHours = i18n.validation.estimateRange;
  }

  if (!members.some(m => m.id === draft.assigneeId)) {
    errors.assigneeId = i18n.validation.invalidAssignee;
  }

  if (!draft.dueDate || isNaN(Date.parse(draft.dueDate))) {
    errors.dueDate = i18n.validation.invalidDate;
  }

  if (Array.isArray(draft.tags)) {
    if (draft.tags.length > 6) {
      errors.tags = i18n.validation.tooManyTags;
    }
    for (const tag of draft.tags) {
      if (tag.length > 20) {
        errors.tags = i18n.validation.tagTooLong;
        break;
      }
    }
  }

  if (!["Backlog", "Todo", "In Progress", "Review", "Done"].includes(draft.status)) {
    errors.status = "Invalid status";
  }

  return errors;
}

export function normalizeTaskDraft(draft: Task): Task {
  return {
    ...draft,
    title: draft.title.trim(),
    description: draft.description.trim(),
    tags: Array.isArray(draft.tags) 
      ? draft.tags.map(t => t.trim()).filter(t => t !== "")
      : [],
    progress: Number(draft.progress),
    estimateHours: Number(draft.estimateHours)
  };
}
