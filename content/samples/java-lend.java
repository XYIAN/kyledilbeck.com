class Library {
  private final Set<String> onShelf = new HashSet<>();

  void add(String title) {
    onShelf.add(title);
  }

  // True only for the first person who asks
  synchronized boolean lend(String title) {
    return onShelf.remove(title);
  }
}
