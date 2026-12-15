import { Check } from 'lucide-react';
import TemplateThumbnail from '../resume/TemplateThumbnail.jsx';
import { TEMPLATES } from '../../templates/registry.js';

// Horizontal strip of thumbnails. Scrolls sideways when there are more than fit.
export default function TemplatePicker({ value, onChange }) {
  return (
    <div className="flex gap-2.5 overflow-x-auto pb-2" role="radiogroup" aria-label="Template">
      {TEMPLATES.map((t) => {
        const active = t.id === value;
        return (
          <button
            key={t.id}
            type="button"
            role="radio"
            aria-checked={active}
            onClick={() => onChange(t.id)}
            className={`w-[84px] shrink-0 rounded-xl p-1.5 text-left transition ${
              active
                ? 'bg-violet-50 ring-2 ring-violet-500'
                : 'bg-white ring-1 ring-slate-200 hover:ring-violet-300'
            }`}
          >
            <div className="relative">
              <TemplateThumbnail layout={t.thumb} accent={t.accent} />
              {active && (
                <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-violet-600 text-white">
                  <Check size={10} />
                </span>
              )}
            </div>
            <p className="mt-1.5 truncate text-[11px] font-semibold text-slate-800">{t.name}</p>
          </button>
        );
      })}
    </div>
  );
}