app.MapPost("/books", (NewBook book, Library library) =>
{
    if (string.IsNullOrWhiteSpace(book.Title))
        return Results.BadRequest("Please give a title.");

    var id = library.Add(book.Title);
    return Results.Created(
        $"/books/{id}", new { id, book.Title });
});
