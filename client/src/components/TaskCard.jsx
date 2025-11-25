const TaskCard = ({ task, onEdit, onDelete, onToggleStatus }) => {
  const statusColors = {
    pending: 'badge-pending',
    in_progress: 'badge-in-progress',
    completed: 'badge-completed'
  };

  const priorityColors = {
    low: 'badge-low',
    medium: 'badge-medium',
    high: 'badge-high'
  };

  const statusLabels = {
    pending: 'Pending',
    in_progress: 'In Progress',
    completed: 'Completed'
  };

  const priorityLabels = {
    low: 'Low',
    medium: 'Medium',
    high: 'High'
  };

  const formatDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const isOverdue = task.due_date && new Date(task.due_date) < new Date() && task.status !== 'completed';

  return (
    <article
      className={`card animate-fade-in ${task.status === 'completed' ? 'opacity-75' : ''}`}
      role="listitem"
      aria-labelledby={`task-title-${task.id}`}
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <h3
          id={`task-title-${task.id}`}
          className={`font-semibold text-gray-900 ${task.status === 'completed' ? 'line-through text-gray-500' : ''}`}
        >
          {task.title}
        </h3>
        <div className="flex gap-1 flex-shrink-0">
          <button
            onClick={() => onEdit(task)}
            className="p-1 text-gray-400 hover:text-primary-600 rounded transition-colors"
            aria-label={`Edit task: ${task.title}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
            </svg>
          </button>
          <button
            onClick={() => onDelete(task.id)}
            className="p-1 text-gray-400 hover:text-red-600 rounded transition-colors"
            aria-label={`Delete task: ${task.title}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>

      {/* Description */}
      {task.description && (
        <p className="mt-2 text-sm text-gray-600 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Badges */}
      <div className="mt-4 flex flex-wrap gap-2">
        <span className={statusColors[task.status]}>
          {statusLabels[task.status]}
        </span>
        <span className={priorityColors[task.priority]}>
          {priorityLabels[task.priority]}
        </span>
      </div>

      {/* Due date */}
      {task.due_date && (
        <div className={`mt-3 flex items-center text-sm ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}>
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>
            {isOverdue ? 'Overdue: ' : 'Due: '}
            {formatDate(task.due_date)}
          </span>
        </div>
      )}

      {/* Toggle status button */}
      <div className="mt-4 pt-4 border-t border-gray-100">
        <button
          onClick={() => onToggleStatus(task.id)}
          className={`w-full btn ${task.status === 'completed' ? 'btn-secondary' : 'btn-primary'} text-sm`}
          aria-label={`Toggle status for task: ${task.title}. Current status: ${statusLabels[task.status]}`}
        >
          {task.status === 'pending' && 'Start Task'}
          {task.status === 'in_progress' && 'Mark Complete'}
          {task.status === 'completed' && 'Reopen Task'}
        </button>
      </div>
    </article>
  );
};

export default TaskCard;
