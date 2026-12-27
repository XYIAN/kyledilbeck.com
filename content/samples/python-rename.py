from datetime import date
from pathlib import Path

# beach.jpg becomes 2026-07-04-beach.jpg
for photo in sorted(Path("photos").glob("*.jpg")):
    day = date.fromtimestamp(photo.stat().st_mtime)
    photo.rename(photo.with_name(f"{day}-{photo.name}"))
