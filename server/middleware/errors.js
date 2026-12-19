import { ZodError } from "zod";
export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}
export function errors(err, req, res, next) {
  if (res.headersSent) return next(err);
  if (err instanceof ZodError) {
    const fields = {};
    for (const issue of err.issues)
      fields[issue.path[0] || "body"] ??= issue.message;
    return res.status(400).json({ message: "Check your input", fields });
  }
  if (err.name === "CastError")
    return res.status(400).json({ message: "Invalid application ID" });
  if (err.type === "entity.too.large")
    return res.status(413).json({ message: "Request too large" });
  if (err.status >= 400 && err.status < 500)
    return res.status(err.status).json({ message: "Invalid request body" });
  console.error(err.name);
  res
    .status(500)
    .json({ message: "Unable to complete the request. Please try again." });
}
