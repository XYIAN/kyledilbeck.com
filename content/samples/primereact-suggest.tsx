<AutoComplete value={title} suggestions={found}
  inputId="title" placeholder="Title of a book"
  completeMethod={({ query }) => setFound(
    titles.filter((t) =>
      t.toLowerCase().includes(query.toLowerCase())))}
  onChange={(e) => setTitle(e.value)} />
