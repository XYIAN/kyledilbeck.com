// The last stop: whatever goes wrong above ends up here.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  const status = error.status ?? 500;
  if (status >= 500) console.error(error); // Details, for us.
  res.status(status).json({
    error: status < 500
      ? "Please check what you sent."
      : "Something went wrong. Please try again.",
  });
});
