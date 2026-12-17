export function apiNotFound(_req, res) {
  return res.status(404).json({ error: 'API route not found' });
}

export function errorMiddleware(err, _req, res, _next) {
  if (err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ error: 'Invalid JSON in request body' });
  }

  if (err?.code === '23505') {
    return res.status(409).json({ error: 'Email is already registered' });
  }

  if (err?.code === '23514' || err?.code === '22P02' || err?.code === '22003') {
    return res.status(400).json({ error: 'Invalid input data' });
  }

  console.error(err);
  return res.status(500).json({ error: 'Internal server error' });
}
