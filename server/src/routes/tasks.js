import { Router } from 'express';
import { 
  getTasks, 
  getTask, 
  createTask, 
  updateTask, 
  toggleTaskStatus,
  deleteTask 
} from '../controllers/taskController.js';
import { authenticate } from '../middleware/auth.js';
import { createTaskValidation, updateTaskValidation, validate } from '../middleware/validation.js';

const router = Router();

// All task routes require authentication
router.use(authenticate);

// GET /api/tasks - Get all tasks with optional filtering
router.get('/', getTasks);

// GET /api/tasks/:id - Get a single task
router.get('/:id', getTask);

// POST /api/tasks - Create a new task
router.post('/', createTaskValidation, validate, createTask);

// PUT /api/tasks/:id - Update a task
router.put('/:id', updateTaskValidation, validate, updateTask);

// PATCH /api/tasks/:id/toggle - Toggle task status
router.patch('/:id/toggle', toggleTaskStatus);

// DELETE /api/tasks/:id - Delete a task
router.delete('/:id', deleteTask);

export default router;
