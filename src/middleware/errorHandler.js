export function notFound(req, res) {
  res.status(404).json({ message: `Not found: ${req.originalUrl}` });
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  console.error(err);
  if (err.name === 'MulterError') {
    const message =
      err.code === 'LIMIT_FILE_SIZE' ? 'Each image must be 4 MB or smaller.' : err.code === 'LIMIT_FILE_COUNT' ? 'Too many images in one request.' : err.message;
    return res.status(400).json({ message });
  }
  const status = err.name === 'ValidationError' || err.name === 'CastError' ? 400 : err.status || 500;
  res.status(status).json({ message: err.message || 'Server error' });
}
