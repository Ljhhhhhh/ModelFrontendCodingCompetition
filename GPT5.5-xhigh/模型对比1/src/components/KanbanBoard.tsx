import { AnimatePresence, motion } from "framer-motion";
import { AlertCircle, CalendarDays } from "lucide-react";
import { TASK_STATUSES, type Member, type Task, type TaskStatus } from "../types";
import { PRIORITY_META, RISK_META, STATUS_META } from "../lib/constants";

interface KanbanBoardProps {
  groupedTasks: Record<TaskStatus, Task[]>;
  members: Member[];
  selectedTaskId: string | null;
  onSelectTask: (taskId: string) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
  onCreateTask: () => void;
}

export function KanbanBoard({
  groupedTasks,
  members,
  selectedTaskId,
  onSelectTask,
  onStatusChange,
  onCreateTask
}: KanbanBoardProps) {
  const total = TASK_STATUSES.reduce((sum, status) => sum + groupedTasks[status].length, 0);

  return (
    <section className="kanban-panel" aria-label="Task kanban board">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Execution</p>
          <h2>Task board</h2>
        </div>
        <button className="icon-button" type="button" onClick={onCreateTask}>
          <span>New task</span>
        </button>
      </div>

      {total === 0 ? (
        <motion.div className="empty-state" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <strong>No tasks in this scope</strong>
          <p>Adjust filters or create a task for the current project.</p>
          <button className="icon-button" type="button" onClick={onCreateTask}>
            <span>Create task</span>
          </button>
        </motion.div>
      ) : (
        <div className="kanban-columns">
          {TASK_STATUSES.map((status) => (
            <article className="kanban-column" key={status}>
              <div className="column-header">
                <span className="status-dot" style={{ background: STATUS_META[status].color }} />
                <strong>{status}</strong>
                <em>{groupedTasks[status].length}</em>
              </div>
              <div className="task-stack">
                <AnimatePresence initial={false}>
                  {groupedTasks[status].map((task) => (
                    <TaskCard
                      key={task.id}
                      task={task}
                      members={members}
                      selected={selectedTaskId === task.id}
                      onSelect={() => onSelectTask(task.id)}
                      onStatusChange={(nextStatus) => onStatusChange(task.id, nextStatus)}
                    />
                  ))}
                </AnimatePresence>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function TaskCard({
  task,
  members,
  selected,
  onSelect,
  onStatusChange
}: {
  task: Task;
  members: Member[];
  selected: boolean;
  onSelect: () => void;
  onStatusChange: (status: TaskStatus) => void;
}) {
  const member = members.find((item) => item.id === task.assigneeId);
  const dueDate = new Date(task.dueDate);

  return (
    <motion.button
      type="button"
      className={`task-card ${selected ? "selected" : ""}`}
      onClick={onSelect}
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      whileHover={{ y: -3 }}
      whileTap={{ scale: 0.99 }}
    >
      <div className="task-card-top">
        <span className="pill" style={{ borderColor: PRIORITY_META[task.priority].color }}>
          {task.priority}
        </span>
        <span className={`risk-pill risk-${task.riskLevel.replace(" ", "-").toLowerCase()}`}>
          <AlertCircle size={13} />
          {task.riskLevel}
        </span>
      </div>
      <strong>{task.title}</strong>
      <p>{task.description}</p>
      <div className="tag-row">
        {task.tags.slice(0, 3).map((tag) => (
          <span key={tag}>#{tag}</span>
        ))}
      </div>
      <div className="progress-track" aria-label={`Progress ${task.progress}%`}>
        <span style={{ width: `${task.progress}%` }} />
      </div>
      <div className="task-card-bottom">
        <span className="avatar" style={{ background: member?.color || "#64748b" }} aria-hidden="true">
          {member?.name.slice(0, 1) || "?"}
        </span>
        <span>{member?.name || "Unassigned"}</span>
        <span className="due-date">
          <CalendarDays size={13} />
          {dueDate.toLocaleDateString(undefined, { month: "short", day: "numeric" })}
        </span>
      </div>
      <label className="card-status-control" onClick={(event) => event.stopPropagation()}>
        <span>Move</span>
        <select
          value={task.status}
          onChange={(event) => onStatusChange(event.target.value as TaskStatus)}
          onClick={(event) => event.stopPropagation()}
        >
          {TASK_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </label>
    </motion.button>
  );
}
