app = Flask(__name__)


@app.get("/books/<int:book_id>")
def show(book_id: int):
    book = library.get(book_id)
    if book is None:
        abort(404)
    return jsonify(book)
