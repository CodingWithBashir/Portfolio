"use client";

export function PrintButton() {
  return (
    <button type="button" onClick={() => window.print()} className="rounded-full border border-line px-5 py-2.5 font-semibold hover:border-accent">
      Print or save as PDF
    </button>
  );
}
