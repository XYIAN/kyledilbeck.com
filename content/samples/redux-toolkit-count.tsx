// Any screen can show the count, and it is always the same.
export function ShelfCount() {
  const count = useSelector((s: RootState) => s.shelf.length);
  return <p>Books on the shelf: {count}</p>;
}
