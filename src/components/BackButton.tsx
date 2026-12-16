export function BackButton() {
  return (
    <button
      type="button"
      className="screen-back-button"
      data-screen-back
      aria-label="Go back to the previous page"
    >
      <span aria-hidden="true">←</span> Back
    </button>
  );
}
