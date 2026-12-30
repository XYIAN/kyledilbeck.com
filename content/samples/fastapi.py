app = FastAPI()


class Book(BaseModel):
    title: str = Field(pattern=r"\S")  # more than spaces
    year: int = Field(ge=1450, le=2100)


@app.post("/books", status_code=201)
async def add(book: Book) -> Book:
    return book  # already checked against the model
