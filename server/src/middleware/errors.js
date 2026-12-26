export function notFound(req, res) {
  res.status(404).json({ error: "route not found" });
}

// Express recognises an error handler by its four parameters.
export function errorHandler(err, req, res, next) {
  // Malformed JSON bodies arrive here with status 400
  if (err.status && err.status < 500) {
    return res.status(err.status).json({ error: "invalid request" });
  }
  console.error(err); // full detail for you, in the logs
  res.status(500).json({ error: "something went wrong" }); // vague for the client
}