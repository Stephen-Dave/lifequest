/** An expected failure with a message that is safe to show to the user. */
export class HttpError extends Error {
  constructor(status, message, fields) {
    super(message);
    this.status = status;
    this.fields = fields;
  }
}

export function notFound() {
  throw new HttpError(404, 'Not found.');
}

// Express recognises error handlers by their four parameters.
// eslint-disable-next-line no-unused-vars
export function handleErrors(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: { message: err.message, fields: err.fields } });
  }
  // Malformed or oversized request bodies.
  if (err.expose && err.status < 500) {
    return res.status(err.status).json({ error: { message: 'The request could not be read.' } });
  }
  // The stack identifies the fault without logging what the user sent.
  console.error(`${req.method} ${req.path} failed\n${err.stack}`);
  return res.status(500).json({ error: { message: 'Something went wrong. Please try again.' } });
}
