import { v4 as uuidv4 } from 'uuid';
import { getDatabase } from '../database/init.js';

// Get all tasks for the authenticated user with filtering and search
export const getTasks = async (req, res, next) => {
  try {
    const db = getDatabase();
    const userId = req.user.userId;
    const { status, priority, search, sortBy = 'created_at', sortOrder = 'desc' } = req.query;
    
    let query = 'SELECT * FROM tasks WHERE user_id = ?';
    const params = [userId];
    
    // Apply filters
    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    
    if (priority) {
      query += ' AND priority = ?';
      params.push(priority);
    }
    
    // Apply search (searches title and description)
    if (search) {
      query += ' AND (title LIKE ? OR description LIKE ?)';
      const searchPattern = `%${search}%`;
      params.push(searchPattern, searchPattern);
    }
    
    // Apply sorting
    const validSortColumns = ['created_at', 'updated_at', 'due_date', 'title', 'priority', 'status'];
    const validSortOrders = ['asc', 'desc'];
    
    const sanitizedSortBy = validSortColumns.includes(sortBy) ? sortBy : 'created_at';
    const sanitizedSortOrder = validSortOrders.includes(sortOrder.toLowerCase()) ? sortOrder : 'desc';
    
    query += ` ORDER BY ${sanitizedSortBy} ${sanitizedSortOrder}`;
    
    const tasks = db.prepare(query).all(...params);
    
    res.json({ tasks, count: tasks.length });
  } catch (error) {
    next(error);
  }
};

// Get a single task by ID
export const getTask = async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const userId = req.user.userId;
    
    const task = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    res.json({ task });
  } catch (error) {
    next(error);
  }
};

// Create a new task
export const createTask = async (req, res, next) => {
  try {
    const db = getDatabase();
    const userId = req.user.userId;
    const { title, description, status = 'pending', priority = 'medium', due_date } = req.body;
    
    const taskId = uuidv4();
    const now = new Date().toISOString();
    
    db.prepare(`
      INSERT INTO tasks (id, user_id, title, description, status, priority, due_date, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(taskId, userId, title, description || null, status, priority, due_date || null, now, now);
    
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(taskId);
    
    res.status(201).json({ message: 'Task created successfully', task });
  } catch (error) {
    next(error);
  }
};

// Update a task
export const updateTask = async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const userId = req.user.userId;
    const { title, description, status, priority, due_date } = req.body;
    
    // Check if task exists and belongs to user
    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    const now = new Date().toISOString();
    
    db.prepare(`
      UPDATE tasks 
      SET title = ?, description = ?, status = ?, priority = ?, due_date = ?, updated_at = ?
      WHERE id = ? AND user_id = ?
    `).run(
      title ?? existingTask.title,
      description !== undefined ? description : existingTask.description,
      status ?? existingTask.status,
      priority ?? existingTask.priority,
      due_date !== undefined ? due_date : existingTask.due_date,
      now,
      id,
      userId
    );
    
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    
    res.json({ message: 'Task updated successfully', task });
  } catch (error) {
    next(error);
  }
};

// Toggle task status
export const toggleTaskStatus = async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const userId = req.user.userId;
    
    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    // Cycle through statuses: pending -> in_progress -> completed -> pending
    const statusCycle = {
      'pending': 'in_progress',
      'in_progress': 'completed',
      'completed': 'pending'
    };
    
    const newStatus = statusCycle[existingTask.status] || 'pending';
    const now = new Date().toISOString();
    
    db.prepare(`
      UPDATE tasks SET status = ?, updated_at = ? WHERE id = ? AND user_id = ?
    `).run(newStatus, now, id, userId);
    
    const task = db.prepare('SELECT * FROM tasks WHERE id = ?').get(id);
    
    res.json({ message: 'Task status toggled successfully', task });
  } catch (error) {
    next(error);
  }
};

// Delete a task
export const deleteTask = async (req, res, next) => {
  try {
    const db = getDatabase();
    const { id } = req.params;
    const userId = req.user.userId;
    
    const existingTask = db.prepare('SELECT * FROM tasks WHERE id = ? AND user_id = ?').get(id, userId);
    
    if (!existingTask) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    db.prepare('DELETE FROM tasks WHERE id = ? AND user_id = ?').run(id, userId);
    
    res.json({ message: 'Task deleted successfully' });
  } catch (error) {
    next(error);
  }
};
