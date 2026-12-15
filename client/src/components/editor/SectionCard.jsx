import { useState } from 'react';
import { ArrowDown, ArrowUp, ChevronDown, ChevronUp, X } from 'lucide-react';
import IconButton from '../ui/IconButton.jsx';

// Collapsible card. Move/remove buttons appear only if their handlers are passed.
export default function SectionCard({
  icon: Icon,
  title,
  children,
  onUp,
  onDown,
  onRemove,
  canUp = true,
  canDown = true,
}) {
  const [open, setOpen] = useState(true);

  return (
    <div className="rounded-2xl bg-white shadow-card ring-1 ring-slate-100">
      <div className="flex items-center justify-between gap-2 px-5 py-3.5">
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex min-w-0 flex-1 items-center gap-3 text-left"
        >
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-50 text-violet-600">
            <Icon size={16} />
          </span>
          <span className="truncate font-semibold text-slate-900">{title}</span>
          {open ? (
            <ChevronUp size={16} className="shrink-0 text-slate-400" />
          ) : (
            <ChevronDown size={16} className="shrink-0 text-slate-400" />
          )}
        </button>

        <div className="flex shrink-0 items-center gap-0.5">
          {onUp && (
            <IconButton label="Move section up" disabled={!canUp} onClick={onUp}>
              <ArrowUp size={15} />
            </IconButton>
          )}
          {onDown && (
            <IconButton label="Move section down" disabled={!canDown} onClick={onDown}>
              <ArrowDown size={15} />
            </IconButton>
          )}
          {onRemove && (
            <IconButton label="Remove section (your content is kept)" danger onClick={onRemove}>
              <X size={15} />
            </IconButton>
          )}
        </div>
      </div>

      {open && <div className="border-t border-slate-100 px-5 py-4">{children}</div>}
    </div>
  );
}