app = FastAPI()


class Book(BaseModel):
    title: str = Field(min_length=1)
    year: int = Field(ge=1450)


@app.post("/books", status_code=201)
async def add(book: Book) -> Book:
    return book  # already checked against the model
