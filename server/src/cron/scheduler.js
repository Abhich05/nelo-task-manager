import cron from 'node-cron';
import { processTaskReminders } from '../controllers/cronController.js';

let cronJob = null;

export const setupCronJobs = () => {
  const intervalMinutes = parseInt(process.env.CRON_INTERVAL_MINUTES) || 20;
  
  // Create cron expression for every N minutes
  const cronExpression = `*/${intervalMinutes} * * * *`;
  
  console.log(`[CRON] Setting up task reminder job to run every ${intervalMinutes} minutes`);
  console.log(`[CRON] Cron expression: ${cronExpression}`);
  
  cronJob = cron.schedule(cronExpression, () => {
    console.log(`\n[CRON] Scheduled job triggered at ${new Date().toISOString()}`);
    try {
      const results = processTaskReminders();
      console.log(`[CRON] Job completed. Notified ${results.usersNotified} user(s) about ${results.tasksIncluded} task(s)`);
    } catch (error) {
      console.error('[CRON] Error processing task reminders:', error);
    }
  }, {
    scheduled: true,
    timezone: 'UTC'
  });
  
  console.log('[CRON] Task reminder job scheduled successfully');
};

export const stopCronJobs = () => {
  if (cronJob) {
    cronJob.stop();
    cronJob = null;
    console.log('[CRON] Task reminder job stopped');
  }
};
