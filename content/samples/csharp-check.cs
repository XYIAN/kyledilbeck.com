public record NewBook(string Title, int Year)
{
    // Null means there is nothing wrong
    public string? Problem() => this switch
    {
        { Title: "" } => "Please give the book a title.",
        { Year: > 2100 } => "That year looks wrong.",
        _ => null,
    };
}
