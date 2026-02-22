import { useState } from 'react';
import { STATUS_LABELS, TASK_STATUS, PRIORITY_LABELS } from '../utils/constants.js';
import { Badge } from './ui/Badge.jsx';
import { Button } from './ui/Button.jsx';

const PRIORITY_VARIANT = { HIGH: 'destructive', MEDIUM: 'warning', LOW: 'default' };

const UNASSIGNED_ID = '__unassigned__';

export default function KanbanBoard({
  tasks,
  onStatusChange,
  onAssign,
  onEditTask,
  showAssignee = false,
  showEdit = false,
  mode = 'status',
  employees = [],
}) {
  const [draggedTask, setDraggedTask] = useState(null);
  const [dragOverColumnId, setDragOverColumnId] = useState(null);

  const isAssigneeMode = mode === 'assignee';

  const columns = isAssigneeMode
    ? [
        { id: UNASSIGNED_ID, label: 'Unassigned', idForFilter: null },
        ...employees.map((e) => ({ id: e.id, label: e.name, idForFilter: e.id })),
      ]
    : TASK_STATUS.map((status) => ({
        id: status,
        label: STATUS_LABELS[status],
        idForFilter: status,
      }));

  const getTasksForColumn = (col) => {
    if (isAssigneeMode) {
      if (col.id === UNASSIGNED_ID) return tasks.filter((t) => !t.assignedToId);
      return tasks.filter((t) => t.assignedToId === col.id);
    }
    return tasks.filter((t) => t.status === col.id);
  };

  const handleDragStart = (e, task) => {
    setDraggedTask(task);
    e.dataTransfer.setData('application/json', JSON.stringify({ taskId: task.id }));
    e.dataTransfer.effectAllowed = 'move';
    e.target.setAttribute('data-dragging', 'true');
  };

  const handleDragEnd = (e) => {
    setDraggedTask(null);
    setDragOverColumnId(null);
    e.target.removeAttribute('data-dragging');
  };

  const handleDragOver = (e, columnId) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    setDragOverColumnId(columnId);
  };

  const handleDragLeave = (e) => {
    if (!e.currentTarget.contains(e.relatedTarget)) setDragOverColumnId(null);
  };

  const handleDrop = (e, targetColumnId) => {
    e.preventDefault();
    setDragOverColumnId(null);
    const task = draggedTask;
    setDraggedTask(null);
    if (!task) return;
    if (isAssigneeMode) {
      if (targetColumnId === UNASSIGNED_ID) return;
      if (task.assignedToId === targetColumnId) return;
      if (onAssign) onAssign(task, targetColumnId);
    } else {
      if (task.status === targetColumnId) return;
      if (onStatusChange) onStatusChange(task, targetColumnId);
    }
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-4">
      {columns.map((col) => {
        const columnTasks = getTasksForColumn(col);
        const isDropTarget = dragOverColumnId === col.id;
        return (
          <div
            key={col.id}
            className={`min-w-[280px] flex-1 rounded-lg border-2 border-dashed transition-colors ${
              isDropTarget ? 'border-primary-500 bg-primary-50/50' : 'border-stone-200 bg-stone-50/50'
            }`}
            onDragOver={(e) => handleDragOver(e, col.id)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, col.id)}
          >
            <div className="border-b border-stone-200 bg-white px-4 py-3">
              <h3 className="font-display text-sm font-semibold text-stone-900">{col.label}</h3>
              <span className="text-xs text-stone-600">{columnTasks.length} tasks</span>
            </div>
            <div className="flex min-h-[120px] flex-col gap-2 p-3">
              {columnTasks.length === 0 && !isDropTarget ? (
                <p className="py-6 text-center text-sm text-stone-500">No tasks</p>
              ) : (
                columnTasks.map((task) => (
                  <div
                    key={task.id}
                    draggable
                    onDragStart={(e) => handleDragStart(e, task)}
                    onDragEnd={handleDragEnd}
                    className="cursor-grab rounded-lg border border-stone-200 bg-white p-3 shadow-sm transition-shadow active:cursor-grabbing hover:shadow-md data-[dragging=true]:opacity-50 data-[dragging=true]:shadow-lg"
                    data-dragging={draggedTask?.id === task.id ? 'true' : undefined}
                  >
                    <p className="font-semibold text-stone-900">{task.title}</p>
                    {task.description && (
                      <p className="mt-1 line-clamp-2 text-sm text-stone-600">
                        {task.description}
                      </p>
                    )}
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      <Badge variant={PRIORITY_VARIANT[task.priority] ?? 'default'}>
                        {PRIORITY_LABELS[task.priority] ?? task.priority}
                      </Badge>
                      {showAssignee && task.assignedTo?.name && !isAssigneeMode && (
                        <span className="text-xs text-stone-500">{task.assignedTo.name}</span>
                      )}
                      {isAssigneeMode && task.assignedTo?.name && (
                        <span className="text-xs text-stone-500">{task.assignedTo.name}</span>
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {!isAssigneeMode && (
                        <select
                          value={task.status}
                          onChange={(e) => onStatusChange(task, e.target.value)}
                          className="h-8 flex-1 min-w-0 rounded-md border border-stone-200 bg-white px-2 text-xs font-medium text-stone-900 focus:outline-none focus:ring-2 focus:ring-primary-500/40"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {TASK_STATUS.map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      )}
                      {showEdit && (
                        <Button
                          variant="ghost"
                          size="sm"
                          className="shrink-0"
                          onClick={(e) => { e.stopPropagation(); onEditTask(task); }}
                        >
                          Edit
                        </Button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
