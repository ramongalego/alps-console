export function ErrorList({ errors }: { errors: string[] }) {
  if (errors.length === 0) return null;

  return (
    <ul role="alert" className="rounded border border-red-300 bg-red-50 p-2 text-sm text-red-800">
      {errors.map((error, index) => (
        <li key={index}>{error}</li>
      ))}
    </ul>
  );
}
