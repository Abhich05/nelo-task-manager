import { useState } from 'react';
import { cronApi } from '../services/api';

const CronPanel = () => {
  const [isRunning, setIsRunning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleRunCron = async () => {
    setIsRunning(true);
    setError(null);
    setResult(null);

    try {
      const response = await cronApi.runManually();
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to run cron job');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <div className="card bg-gray-50 border-gray-300">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-semibold text-gray-900">Cron Job Manager</h3>
          <p className="text-sm text-gray-600">
            Task reminder emails run every 20 minutes. Use this panel to trigger manually for demo.
          </p>
        </div>
        <button
          onClick={handleRunCron}
          disabled={isRunning}
          className="btn-primary"
          aria-busy={isRunning}
        >
          {isRunning ? (
            <>
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                xmlns="http://www.w3.org/2000/svg"
                fill="none"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Running...
            </>
          ) : (
            <>
              <svg
                className="w-4 h-4 mr-2"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                />
              </svg>
              Run Now
            </>
          )}
        </button>
      </div>

      {/* Error display */}
      {error && (
        <div
          className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm"
          role="alert"
        >
          {error}
        </div>
      )}

      {/* Result display */}
      {result && (
        <div className="mt-4 bg-white border border-gray-200 rounded-lg p-4">
          <h4 className="font-medium text-gray-900 mb-2">Cron Job Result</h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between">
              <dt className="text-gray-600">Timestamp:</dt>
              <dd className="font-medium">{new Date(result.timestamp).toLocaleString()}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-600">Users Notified:</dt>
              <dd className="font-medium">{result.results.usersNotified}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-gray-600">Tasks in Reminders:</dt>
              <dd className="font-medium">{result.results.totalTasksInReminders}</dd>
            </div>
          </dl>

          {result.results.emailsSent && result.results.emailsSent.length > 0 && (
            <div className="mt-4">
              <h5 className="font-medium text-gray-900 mb-2">Emails Sent (Mock)</h5>
              <ul className="space-y-1" role="list">
                {result.results.emailsSent.map((email, index) => (
                  <li key={index} className="text-sm text-gray-600 flex justify-between">
                    <span>{email.to}</span>
                    <span className="text-gray-400">{email.taskCount} task(s)</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <p className="mt-4 text-xs text-gray-500">
            Note: Check the server console for detailed mock email output.
          </p>
        </div>
      )}
    </div>
  );
};

export default CronPanel;
