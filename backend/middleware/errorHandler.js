export function notFound(_req, res) {
  res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Route not found' } });
}

export function errorHandler(error, _req, res, _next) {
  const status = error.statusCode || (error.code === 11000 ? 409 : error.name === 'ValidationError' || error.name === 'CastError' ? 400 : 500);
  if (status >= 500 && error.code !== 'DATABASE_UNAVAILABLE') console.error(error);
  const exposeMessage = status < 500 || error.code === 'DATABASE_UNAVAILABLE';
  res.status(status).json({
    success: false,
    error: {
      code: typeof error.code === 'string' ? error.code : status === 409 ? 'CONFLICT' : status === 400 ? 'VALIDATION_ERROR' : 'INTERNAL_ERROR',
      message: !exposeMessage ? 'An unexpected server error occurred' : status === 409 ? 'This record already exists or conflicts with another request' : error.message
    }
  });
}
