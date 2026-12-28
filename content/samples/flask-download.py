@app.get("/books.csv")
def download():
    file = io.StringIO(newline="")
    rows = csv.writer(file)
    rows.writerow(["Title", "Year"])
    for book in library.values():
        rows.writerow([book["title"], book["year"]])
    name = "attachment; filename=books.csv"
    return Response(file.getvalue(), mimetype="text/csv",
                    headers={"Content-Disposition": name})
