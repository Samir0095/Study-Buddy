import React, { createContext, useState, useEffect, useContext, useCallback } from 'react';
import { api } from '../utils/api';
import { useAuth } from './AuthContext';

const PlannerContext = createContext(null);

export const PlannerProvider = ({ children }) => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loadingTasks, setLoadingTasks] = useState(false);
  const [filters, setFilters] = useState({
    subject: '',
    priority: '',
    isCompleted: 'all', // 'all', 'active', 'completed'
  });
  const [sortBy, setSortBy] = useState('deadline');
  const [sortOrder, setSortOrder] = useState('asc');

  const fetchTasks = useCallback(async () => {
    if (!user) return;
    setLoadingTasks(true);
    try {
      // Build query string parameters
      const params = new URLSearchParams();
      if (filters.subject) params.append('subject', filters.subject);
      if (filters.priority) params.append('priority', filters.priority);
      if (filters.isCompleted === 'active') params.append('isCompleted', 'false');
      if (filters.isCompleted === 'completed') params.append('isCompleted', 'true');
      
      params.append('sortBy', sortBy);
      params.append('sortOrder', sortOrder);

      const data = await api.get(`/tasks?${params.toString()}`);
      setTasks(data);
    } catch (error) {
      console.error('Error fetching planner tasks:', error);
    } finally {
      setLoadingTasks(false);
    }
  }, [user, filters, sortBy, sortOrder]);

  // Refetch when dependencies shift
  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = async (taskData) => {
    try {
      const newTask = await api.post('/tasks', taskData);
      setTasks((prev) => [...prev, newTask]);
      return newTask;
    } catch (error) {
      console.error('Error creating task:', error);
      throw error;
    }
  };

  const updateTask = async (id, taskData) => {
    try {
      const updated = await api.put(`/tasks/${id}`, taskData);
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      return updated;
    } catch (error) {
      console.error('Error updating task:', error);
      throw error;
    }
  };

  const toggleTaskComplete = async (id, isCompleted) => {
    try {
      const updated = await api.put(`/tasks/${id}`, { isCompleted: !isCompleted });
      setTasks((prev) => prev.map((t) => (t.id === id ? updated : t)));
      return updated;
    } catch (error) {
      console.error('Error toggling task completion:', error);
      throw error;
    }
  };

  const deleteTask = async (id) => {
    try {
      await api.delete(`/tasks/${id}`);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (error) {
      console.error('Error deleting task:', error);
      throw error;
    }
  };

  return (
    <PlannerContext.Provider
      value={{
        tasks,
        loadingTasks,
        filters,
        setFilters,
        sortBy,
        setSortBy,
        sortOrder,
        setSortOrder,
        fetchTasks,
        createTask,
        updateTask,
        deleteTask,
        toggleTaskComplete,
      }}
    >
      {children}
    </PlannerContext.Provider>
  );
};

export const usePlanner = () => {
  const context = useContext(PlannerContext);
  if (!context) {
    throw new Error('usePlanner must be used inside a PlannerProvider');
  }
  return context;
};
