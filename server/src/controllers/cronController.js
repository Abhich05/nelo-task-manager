import { getDatabase } from '../database/init.js';

// Mock email sending function - logs to console for demo purposes
const sendMockEmail = (user, tasks) => {
  console.log('\n========================================');
  console.log('MOCK EMAIL NOTIFICATION');
  console.log('========================================');
  console.log(`To: ${user.email}`);
  console.log(`Subject: Task Reminder - You have ${tasks.length} upcoming task(s)`);
  console.log('----------------------------------------');
  console.log('Body:');
  console.log(`Hello ${user.name},\n`);
  console.log('This is a reminder about your upcoming tasks:\n');
  
  tasks.forEach((task, index) => {
    console.log(`${index + 1}. ${task.title}`);
    console.log(`   Priority: ${task.priority}`);
    console.log(`   Status: ${task.status}`);
    console.log(`   Due: ${task.due_date || 'No due date'}`);
    console.log('');
  });
  
  console.log('Please complete these tasks on time.');
  console.log('\nBest regards,');
  console.log('Task Manager Team');
  console.log('========================================\n');
};

// Process task reminders
export const processTaskReminders = () => {
  const db = getDatabase();
  
  // Get all users with pending or in-progress tasks
  const users = db.prepare(`
    SELECT DISTINCT u.id, u.email, u.name 
    FROM users u
    INNER JOIN tasks t ON t.user_id = u.id
    WHERE t.status != 'completed'
  `).all();
  
  const results = {
    usersNotified: 0,
    tasksIncluded: 0,
    emailsSent: []
  };
  
  users.forEach(user => {
    // Get pending/in-progress tasks for this user
    const tasks = db.prepare(`
      SELECT * FROM tasks 
      WHERE user_id = ? AND status != 'completed'
      ORDER BY 
        CASE priority 
          WHEN 'high' THEN 1 
          WHEN 'medium' THEN 2 
          WHEN 'low' THEN 3 
        END,
        due_date ASC
    `).all(user.id);
    
    if (tasks.length > 0) {
      sendMockEmail(user, tasks);
      results.usersNotified++;
      results.tasksIncluded += tasks.length;
      results.emailsSent.push({
        to: user.email,
        taskCount: tasks.length,
        timestamp: new Date().toISOString()
      });
    }
  });
  
  return results;
};

// Manual cron trigger endpoint handler
export const runCronManually = async (req, res, next) => {
  try {
    console.log('\n[CRON] Manual trigger initiated at', new Date().toISOString());
    
    const results = processTaskReminders();
    
    res.json({
      message: 'Cron job executed successfully',
      timestamp: new Date().toISOString(),
      results: {
        usersNotified: results.usersNotified,
        totalTasksInReminders: results.tasksIncluded,
        emailsSent: results.emailsSent
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get cron status
export const getCronStatus = async (req, res) => {
  const intervalMinutes = parseInt(process.env.CRON_INTERVAL_MINUTES) || 20;
  const demoMode = process.env.DEMO_MODE === 'true';
  
  res.json({
    status: 'active',
    intervalMinutes,
    demoMode,
    nextRunDescription: `Every ${intervalMinutes} minutes`,
    manualTriggerEndpoint: '/api/cron/run'
  });
};
