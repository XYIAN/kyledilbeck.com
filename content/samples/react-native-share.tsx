export function ShareButton({ book }: { book: Book }) {
  const share = () =>
    Share.share({ message: `You might like ${book.title}.` });
  return (
    <Pressable accessibilityRole="button" onPress={share}>
      <Text>Share</Text>
    </Pressable>
  );
}
