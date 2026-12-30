// Any screen can show the count, and they always agree.
export function ShelfCount() {
  const count = useSelector((s: RootState) => s.shelf.length);
  return <p>Books on the shelf: {count}</p>;
}
