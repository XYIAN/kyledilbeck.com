// The last stop: whatever goes wrong above ends up here.
app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  console.error(error); // The details are for us,
  res.status(500).json({ // and a clear message for the visitor.
    error: "Something went wrong. Please try again.",
  });
});
