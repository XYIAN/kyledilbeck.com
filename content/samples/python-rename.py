from datetime import date
from pathlib import Path

# beach.jpg becomes 2026-07-04-beach.jpg, once
for photo in sorted(Path("photos").glob("*.jpg")):
    day = str(date.fromtimestamp(photo.stat().st_mtime))
    if not photo.name.startswith(day):
        photo.rename(photo.with_name(f"{day}-{photo.name}"))
