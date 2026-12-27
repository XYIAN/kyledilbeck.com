// Someone asks for a book: look it up and send it back
app.get("/api/books/:id", (request, response) => {
  const book = books.get(request.params.id);

  if (book) response.json(book);
  else response.status(404).json({ error: "No such book" });
});
