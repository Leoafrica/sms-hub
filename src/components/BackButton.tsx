export function BackButton() {
  return (
    <button
      type="button"
      className="screen-back-button"
      data-screen-back
      aria-label="Go back to the previous page"
      title="Go back"
    >
      <span className="back-button-icon" aria-hidden="true">
        <svg viewBox="0 0 24 24">
          <path d="m15 18-6-6 6-6" />
        </svg>
      </span>
      <span>Back</span>
    </button>
  );
}
