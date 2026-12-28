<label>
  Title of a book
  <AutoComplete value={title} suggestions={found}
    completeMethod={({ query }) => setFound(
      titles.filter((t) =>
        t.toLowerCase().includes(query.toLowerCase())))}
    onChange={(e) => setTitle(e.value)} />
</label>
