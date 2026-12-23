function Search({ books }: { books: string[] }) {
  const [text, setText] = useState("");
  const found = books.filter((b) => b.includes(text));
  return (
    <label>
      Search
      <input onChange={(e) => setText(e.target.value)} />
      <output>{found.length} found</output>
    </label>
  );
}
