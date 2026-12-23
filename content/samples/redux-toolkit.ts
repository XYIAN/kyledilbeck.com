const shelf = createSlice({
  name: "shelf",
  initialState: [] as Book[],
  reducers: {
    // Looks like a change in place; Immer makes a copy.
    added: (books, action: PayloadAction<Book>) => {
      books.push(action.payload);
    },
  },
});
