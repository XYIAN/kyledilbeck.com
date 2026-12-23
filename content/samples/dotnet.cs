var builder = WebApplication.CreateBuilder(args);
builder.Services.AddSingleton<Library>();
var app = builder.Build();

app.MapGet("/books/{id:int}", (int id, Library library) =>
    library.Find(id) is { } book
        ? Results.Ok(book)
        : Results.NotFound());

app.Run();
