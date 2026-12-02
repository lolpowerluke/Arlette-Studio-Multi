import ApiError from '../utils/ApiError.js';
import env from '../utils/env.js';

export function notFound(req, res, next) {
  next(ApiError.notFound(`Route ${req.method} ${req.originalUrl} bestaat niet`));
}

export function errorHandler(err, req, res, next) {
  // Malformed JSON body from express.json()
  if (err.type === 'entity.parse.failed') {
    err = new ApiError('VALIDATION_ERROR', 'Ongeldige JSON', {});
  }

  if (!(err instanceof ApiError)) {
    console.error(err.stack);
    const message = env.server.environment === 'development' ? err.message : 'Er ging iets mis';
    err = new ApiError('INTERNAL', message);
  }

  const body = { code: err.code, message: err.message };
  if (err.code === 'VALIDATION_ERROR') body.fields = err.fields ?? {};
  res.status(err.status).json({ error: body });
}
