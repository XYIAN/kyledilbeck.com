public record Book(string Title, int Year);

public static class Shelf
{
    public static IEnumerable<string> Since(
        this IEnumerable<Book> books, int year) =>
        books.Where(b => b.Year >= year)
             .OrderBy(b => b.Title)
             .Select(b => b.Title);
}
