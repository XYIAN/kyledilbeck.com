public record NewBook(string? Title, int Year)
{
    // Null means there is nothing wrong
    public string? Problem() =>
        string.IsNullOrWhiteSpace(Title)
            ? "Please give the book a title."
        : Year is < 0 or > 2100
            ? "That year looks wrong."
        : null;
}
