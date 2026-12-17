import { format, isPast, parseISO } from 'date-fns';

function formatDeadline(deadline) {
  if (!deadline) return null;
  try {
    return format(parseISO(deadline), 'MMM d, yyyy');
  } catch {
    return null;
  }
}

export default function TaskCard({ task, onEdit, onDelete, onStatusChange }) {
  const deadlineLabel = formatDeadline(task.deadline);
  const overdue =
    task.deadline && task.status !== 'completed' && isPast(parseISO(task.deadline));

  return (
    <article className={`task-card priority-${task.priority}`}>
      <div className="task-card-top">
        <div className="task-badges">
          <span className={`badge priority ${task.priority}`}>{task.priority}</span>
          <span className="badge category">{task.category}</span>
          {task.aiGenerated ? <span className="badge ai">AI</span> : null}
        </div>
        <select
          className="status-select"
          value={task.status}
          onChange={(e) => onStatusChange(task._id, e.target.value)}
          aria-label={`Status for ${task.title}`}
        >
          <option value="todo">todo</option>
          <option value="in-progress">in-progress</option>
          <option value="completed">completed</option>
        </select>
      </div>

      <h3>{task.title}</h3>
      {task.description ? <p className="task-desc">{task.description}</p> : null}

      {task.subtasks?.length ? (
        <ul className="subtask-preview">
          {task.subtasks.slice(0, 3).map((s, i) => (
            <li key={`${task._id}-sub-${i}`} className={s.completed ? 'done' : ''}>
              {s.title}
            </li>
          ))}
          {task.subtasks.length > 3 ? <li>+{task.subtasks.length - 3} more</li> : null}
        </ul>
      ) : null}

      <div className="task-card-footer">
        <span className={`deadline ${overdue ? 'overdue' : ''}`}>
          {deadlineLabel ? (overdue ? `Overdue · ${deadlineLabel}` : `Due ${deadlineLabel}`) : 'No deadline'}
        </span>
        <div className="task-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onEdit(task)}>
            Edit
          </button>
          <button type="button" className="btn btn-danger btn-sm" onClick={() => onDelete(task)}>
            Delete
          </button>
        </div>
      </div>
    </article>
  );
}
