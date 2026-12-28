@app.get("/books/{book_id}")
async def show(book_id: int) -> Book:
    book = library.get(book_id)
    if book is None:
        raise HTTPException(404, "We do not have that book")
    return book
