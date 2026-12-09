"use client";

// A submit button that asks first (Publish now, Take it off the site).
export function ConfirmButton({ ask, className, children }: { ask: string; className: string; children: React.ReactNode }) {
  return (
    <button
      type="submit"
      className={className}
      onClick={(e) => {
        if (!window.confirm(ask)) e.preventDefault();
      }}
    >
      {children}
    </button>
  );
}
