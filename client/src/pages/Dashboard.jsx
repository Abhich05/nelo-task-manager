import { useState, useEffect, useCallback } from 'react';
import { useTask } from '../context/TaskContext';
import TaskList from '../components/TaskList';
import TaskForm from '../components/TaskForm';
import TaskFilters from '../components/TaskFilters';
import CronPanel from '../components/CronPanel';
import Modal from '../components/Modal';

const Dashboard = () => {
  const { tasks, loading, error, fetchTasks, createTask, updateTask, deleteTask, toggleTaskStatus, filters, updateFilters, clearError } = useTask();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [showCronPanel, setShowCronPanel] = useState(false);

  // Fetch tasks only on initial mount
  useEffect(() => {
    fetchTasks();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSearch = useCallback((searchTerm) => {
    updateFilters({ search: searchTerm });
    fetchTasks({ search: searchTerm });
  }, [updateFilters, fetchTasks]);

  const handleFilterChange = useCallback((newFilters) => {
    updateFilters(newFilters);
    fetchTasks(newFilters);
  }, [updateFilters, fetchTasks]);

  const handleCreateTask = async (taskData) => {
    const result = await createTask(taskData);
    if (result.success) {
      setIsModalOpen(false);
    }
    return result;
  };

  const handleUpdateTask = async (taskData) => {
    const result = await updateTask(editingTask.id, taskData);
    if (result.success) {
      setIsModalOpen(false);
      setEditingTask(null);
    }
    return result;
  };

  const handleEditClick = (task) => {
    setEditingTask(task);
    setIsModalOpen(true);
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      await deleteTask(taskId);
    }
  };

  const handleToggleStatus = async (taskId) => {
    await toggleTaskStatus(taskId);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingTask(null);
    clearError();
  };

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Tasks</h1>
          <p className="text-sm text-gray-600 mt-1">
            Manage your tasks and stay organized
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowCronPanel(!showCronPanel)}
            className="btn-secondary"
            aria-expanded={showCronPanel}
            aria-controls="cron-panel"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            Cron
          </button>
          <button
            onClick={() => setIsModalOpen(true)}
            className="btn-primary"
            aria-label="Create new task"
          >
            <svg
              className="w-5 h-5 mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 4v16m8-8H4"
              />
            </svg>
            New Task
          </button>
        </div>
      </div>

      {/* Cron panel */}
      {showCronPanel && (
        <div id="cron-panel">
          <CronPanel />
        </div>
      )}

      {/* Error message */}
      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg"
          role="alert"
          aria-live="polite"
        >
          <div className="flex justify-between items-center">
            <p className="text-sm">{error}</p>
            <button
              onClick={clearError}
              className="text-red-500 hover:text-red-700"
              aria-label="Dismiss error"
            >
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
        </div>
      )}

      {/* Filters */}
      <TaskFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        onSearch={handleSearch}
      />

      {/* Task list */}
      <TaskList
        tasks={tasks}
        loading={loading}
        onEdit={handleEditClick}
        onDelete={handleDeleteTask}
        onToggleStatus={handleToggleStatus}
      />

      {/* Task form modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={editingTask ? 'Edit Task' : 'Create New Task'}
      >
        <TaskForm
          task={editingTask}
          onSubmit={editingTask ? handleUpdateTask : handleCreateTask}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

export default Dashboard;
