"use client";

import { useEffect, useRef } from "react";
import { Star, Inbox, Loader2, ChevronLeft, ChevronRight, X } from "lucide-react";
import { STATUS_STYLE } from "@/lib/format";

export const cx = (...c) => c.filter(Boolean).join(" ");

export const StatusBadge = ({ value }) => (
  <span className={cx("badge capitalize", STATUS_STYLE[value] || "badge-gray")}>{value}</span>
);

export const Spinner = ({ className }) => <Loader2 className={cx("animate-spin", className)} aria-label="Loading" />;

export function Stars({ value = 0, size = 16 }) {
  return (
    <span className="inline-flex" aria-label={`${Number(value).toFixed(1)} out of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star key={n} size={size} className={n <= Math.round(value) ? "fill-genda-500 text-genda-500" : "text-line"} />
      ))}
    </span>
  );
}

export function EmptyState({ title, text, action }) {
  return (
    <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border-2 border-dashed border-line bg-white/60 px-6 py-14 text-center">
      <Inbox className="text-mute" size={36} />
      <h3 className="text-lg font-bold">{title}</h3>
      {text && <p className="max-w-md text-sm text-mute">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ message, onRetry }) {
  return (
    <div className="rounded-2xl border border-lal-600/30 bg-lal-100 p-6 text-center" role="alert">
      <p className="font-semibold text-lal-600">{message || "We could not load this."}</p>
      {onRetry && <button className="btn btn-outline btn-sm mt-3" onClick={onRetry}>Try again</button>}
    </div>
  );
}

export const Skeleton = ({ className }) => <div className={cx("skeleton", className)} />;

export function TableSkeleton({ rows = 5 }) {
  return (
    <div className="space-y-3 p-4" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => <Skeleton key={i} className="h-10 w-full" />)}
    </div>
  );
}

export function Pagination({ meta, onPage }) {
  if (!meta || meta.totalPages <= 1) return null;
  const { page, totalPages } = meta;
  return (
    <nav className="mt-6 flex items-center justify-center gap-2" aria-label="Pagination">
      <button className="btn btn-outline btn-sm" disabled={page <= 1} onClick={() => onPage(page - 1)}>
        <ChevronLeft size={16} /> Previous
      </button>
      <span className="px-3 text-sm font-semibold">Page {page} of {totalPages}</span>
      <button className="btn btn-outline btn-sm" disabled={page >= totalPages} onClick={() => onPage(page + 1)}>
        Next <ChevronRight size={16} />
      </button>
    </nav>
  );
}

export function Modal({ open, title, onClose, children, wide }) {
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    ref.current?.focus();
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
      <div className="absolute inset-0 bg-nil-950/60" onClick={onClose} />
      <div ref={ref} tabIndex={-1} className={cx("card relative max-h-[90vh] w-full overflow-y-auto p-6 shadow-2xl", wide ? "max-w-3xl" : "max-w-md")}>
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 className="text-xl font-bold">{title}</h2>
          <button className="btn btn-ghost btn-sm !px-2" onClick={onClose} aria-label="Close"><X size={18} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", danger, busy, onConfirm, onClose }) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="text-sm text-mute">{message}</p>
      <div className="mt-6 flex justify-end gap-3">
        <button className="btn btn-outline btn-sm" onClick={onClose}>Keep it</button>
        <button className={cx("btn btn-sm", danger ? "btn-danger" : "btn-primary")} disabled={busy} onClick={onConfirm}>
          {busy && <Spinner className="size-4" />} {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}

export function Field({ label, error, children, hint }) {
  return (
    <div>
      {label && <label className="label">{label}</label>}
      {children}
      {hint && !error && <p className="mt-1 text-xs text-mute">{hint}</p>}
      {error && <p className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function SectionHeading({ title, text, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h2 className="text-3xl font-extrabold sm:text-4xl">{title}</h2>
        {text && <p className="mt-2 max-w-xl text-mute">{text}</p>}
      </div>
      {action}
    </div>
  );
}
