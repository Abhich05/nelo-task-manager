import { createContext, useContext, useState, useCallback, useRef } from 'react';
import api from '../services/api';

const TaskContext = createContext(null);

export const useTask = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTask must be used within a TaskProvider');
  }
  return context;
};

export const TaskProvider = ({ children }) => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    search: '',
    sortBy: 'created_at',
    sortOrder: 'desc'
  });

  // Use ref to access current filters without causing re-renders
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const fetchTasks = useCallback(async (customFilters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      const appliedFilters = { ...filtersRef.current, ...customFilters };
      
      if (appliedFilters.status) params.append('status', appliedFilters.status);
      if (appliedFilters.priority) params.append('priority', appliedFilters.priority);
      if (appliedFilters.search) params.append('search', appliedFilters.search);
      if (appliedFilters.sortBy) params.append('sortBy', appliedFilters.sortBy);
      if (appliedFilters.sortOrder) params.append('sortOrder', appliedFilters.sortOrder);
      
      const response = await api.get(`/tasks?${params.toString()}`);
      setTasks(response.data.tasks);
      return response.data.tasks;
    } catch (err) {
      const message = err.response?.data?.error || 'Failed to fetch tasks';
      setError(message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const getTask = useCallback(async (id) => {
    try {
      const response = await api.get(`/tasks/${id}`);
      return response.data.task;
    } catch (err) {
      const message = err.response?.data?.error || 'Failed to fetch task';
      setError(message);
      return null;
    }
  }, []);

  const createTask = useCallback(async (taskData) => {
    setError(null);
    try {
      const response = await api.post('/tasks', taskData);
      setTasks(prev => [response.data.task, ...prev]);
      return { success: true, task: response.data.task };
    } catch (err) {
      const message = err.response?.data?.error || 'Failed to create task';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const updateTask = useCallback(async (id, taskData) => {
    setError(null);
    try {
      const response = await api.put(`/tasks/${id}`, taskData);
      setTasks(prev => prev.map(task => task.id === id ? response.data.task : task));
      return { success: true, task: response.data.task };
    } catch (err) {
      const message = err.response?.data?.error || 'Failed to update task';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const toggleTaskStatus = useCallback(async (id) => {
    setError(null);
    try {
      const response = await api.patch(`/tasks/${id}/toggle`);
      setTasks(prev => prev.map(task => task.id === id ? response.data.task : task));
      return { success: true, task: response.data.task };
    } catch (err) {
      const message = err.response?.data?.error || 'Failed to toggle task status';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const deleteTask = useCallback(async (id) => {
    setError(null);
    try {
      await api.delete(`/tasks/${id}`);
      setTasks(prev => prev.filter(task => task.id !== id));
      return { success: true };
    } catch (err) {
      const message = err.response?.data?.error || 'Failed to delete task';
      setError(message);
      return { success: false, error: message };
    }
  }, []);

  const updateFilters = useCallback((newFilters) => {
    setFilters(prev => ({ ...prev, ...newFilters }));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value = {
    tasks,
    loading,
    error,
    filters,
    fetchTasks,
    getTask,
    createTask,
    updateTask,
    toggleTaskStatus,
    deleteTask,
    updateFilters,
    clearError
  };

  return (
    <TaskContext.Provider value={value}>
      {children}
    </TaskContext.Provider>
  );
};
