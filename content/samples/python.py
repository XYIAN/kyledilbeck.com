from collections import Counter
from pathlib import Path


def top_words(path: Path, n: int = 3) -> list[str]:
    words = path.read_text().lower().split()
    return [word for word, _ in Counter(words).most_common(n)]
