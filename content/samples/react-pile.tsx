function Pile({ books }: { books: string[] }) {
  const [pile, setPile] = useState<string[]>([]);
  const add = (book: string) => setPile([...pile, book]);
  return (
    <>
      <p>{pile.length} on your pile</p>
      {books.filter((b) => !pile.includes(b)).map((b) => (
        <button key={b} onClick={() => add(b)}>Add {b}</button>
      ))}
    </>
  );
}
