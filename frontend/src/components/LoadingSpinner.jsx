export default function LoadingSpinner({ label = 'Loading…', size = 'md' }) {
  return (
    <div className={`spinner-wrap spinner-${size}`} role="status" aria-live="polite">
      <div className="spinner" />
      {label ? <p>{label}</p> : null}
    </div>
  );
}
