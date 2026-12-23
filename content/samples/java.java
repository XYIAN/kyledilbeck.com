record Book(String title, int year) {}

class Shelf {
  static List<String> since(List<Book> books, int year) {
    return books.stream()
        .filter(b -> b.year() >= year)
        .map(Book::title)
        .sorted()
        .toList();
  }
}
