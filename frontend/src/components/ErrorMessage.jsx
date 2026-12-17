export default function ErrorMessage({ error, className = "mb-4 text-error" }) {
  if (!error) return null;
  return (
    <p role="alert" className={className}>
      {error}
    </p>
  );
}
