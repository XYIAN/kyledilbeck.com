// Say it in words people know, whatever goes wrong
try {
  const answer = await fetch("/api/books/999");

  if (answer.status === 404) show("We do not have that book.");
  else if (!answer.ok) show("Something broke. Please try again.");
  else show((await answer.json()).title);
} catch {
  show("No connection. Please try again.");
}
