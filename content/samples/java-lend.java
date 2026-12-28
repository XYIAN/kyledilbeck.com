class Library {
  private final Set<String> shelf = ConcurrentHashMap.newKeySet();

  void add(String title) {
    shelf.add(title);
  }

  // True only for the first person who asks
  boolean lend(String title) {
    return shelf.remove(title);
  }
}
