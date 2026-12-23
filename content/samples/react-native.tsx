export function Books({ books, onOpen }: Props) {
  return (
    <FlatList
      data={books}
      keyExtractor={(book) => book.id}
      renderItem={({ item }) => (
        <Pressable onPress={() => onOpen(item)}>
          <Text>{item.title}</Text>
        </Pressable>
      )} />
  );
}
