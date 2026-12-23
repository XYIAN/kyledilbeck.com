type Result<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

function unwrap<T>(result: Result<T>): T {
  // The compiler knows which case has a value.
  if (result.ok) return result.value;
  throw new Error(result.error);
}
