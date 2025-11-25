export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);
  
  // Handle validation errors
  if (err.type === 'validation') {
    return res.status(400).json({
      error: 'Validation error',
      details: err.errors
    });
  }
  
  // Handle SQLite errors
  if (err.code && err.code.startsWith('SQLITE')) {
    return res.status(500).json({
      error: 'Database error',
      message: process.env.NODE_ENV === 'development' ? err.message : 'An error occurred'
    });
  }
  
  // Default error response
  const statusCode = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  
  res.status(statusCode).json({
    error: message,
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
};
