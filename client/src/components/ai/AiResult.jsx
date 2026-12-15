// Shows an AI suggestion with Use / Discard. Nothing changes until "Use this" is clicked.
export function AiResult({ title, notes = [], onApply, onDiscard, applyLabel = 'Use this', children }) {
  return (
    <div className="rounded-xl border border-violet-200 bg-violet-50/50 p-3.5">
      <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">{title}</p>
      <div className="mt-2 text-sm text-slate-800">{children}</div>
      {notes.length > 0 && (
        <ul className="mt-2 list-disc space-y-0.5 pl-5 text-xs text-slate-500">
          {notes.map((n, i) => (
            <li key={i}>{n}</li>
          ))}
        </ul>
      )}
      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onApply}
          className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-violet-700"
        >
          {applyLabel}
        </button>
        <button
          type="button"
          onClick={onDiscard}
          className="rounded-lg bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 ring-1 ring-slate-200 hover:bg-slate-50"
        >
          Discard
        </button>
      </div>
    </div>
  );
}

export function AiError({ message, onDismiss }) {
  if (!message) return null;
  return (
    <div role="alert" className="flex items-start justify-between gap-3 rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
      <span>{message}</span>
      <button type="button" onClick={onDismiss} className="shrink-0 font-semibold hover:underline">
        Dismiss
      </button>
    </div>
  );
}