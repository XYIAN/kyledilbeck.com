class Book(models.Model):
    title = models.CharField(max_length=200)
    year = models.PositiveIntegerField(db_index=True)


def recent(request):
    books = Book.objects.filter(year__gte=2020)
    found = list(books.values("title", "year"))
    return JsonResponse({"books": found})
