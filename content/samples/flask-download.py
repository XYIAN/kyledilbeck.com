@app.get("/books.csv")
def download():
    file = io.StringIO(newline="")
    rows = csv.writer(file)
    rows.writerow(["Title", "Year"])
    for book in library.values():
        rows.writerow([book["title"], book["year"]])
    name = "attachment; filename=books.csv"
    # The mark in utf-8-sig tells Excel how to read "Brontë".
    text = file.getvalue().encode("utf-8-sig")
    return Response(text, mimetype="text/csv",
                    headers={"Content-Disposition": name})
