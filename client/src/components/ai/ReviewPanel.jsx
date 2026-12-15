import AiButton from './AiButton.jsx';
import { AiError } from './AiResult.jsx';
import useAiAction from '../../hooks/useAiAction.js';
import { reviewResume } from '../../lib/aiApi.js';

const BADGE = {
  high: 'bg-red-100 text-red-700',
  medium: 'bg-amber-100 text-amber-700',
  low: 'bg-slate-100 text-slate-600',
};

export default function ReviewPanel({ resumeId, targetRole, ensureSaved }) {
  const ai = useAiAction(async () => {
    if (!(await ensureSaved())) throw new Error('Fix the save error first, then try again.');
    return reviewResume(resumeId, targetRole.trim());
  });

  return (
    <div className="space-y-2">
      <AiButton loading={ai.loading} disabled={ai.loading} onClick={() => ai.start()}>
        Review my resume
      </AiButton>

      <AiError message={ai.error} onDismiss={ai.clear} />

      {ai.result && (
        <div className="space-y-3 rounded-xl border border-violet-200 bg-violet-50/50 p-3.5 text-sm text-slate-800">
          {ai.result.strengths.length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">Strengths</p>
              <ul className="mt-1 list-disc space-y-0.5 pl-5">
                {ai.result.strengths.map((s, i) => (
                  <li key={i}>{s}</li>
                ))}
              </ul>
            </div>
          )}
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-violet-700">Suggestions</p>
            <ul className="mt-1.5 space-y-2">
              {ai.result.suggestions.map((s, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className={`mt-0.5 shrink-0 rounded px-1.5 py-0.5 text-[10px] font-bold uppercase ${BADGE[s.priority]}`}>
                    {s.priority}
                  </span>
                  <span>
                    <span className="font-semibold capitalize">{s.section}: </span>
                    {s.tip}
                  </span>
                </li>
              ))}
            </ul>
          </div>
          <button type="button" onClick={ai.clear} className="text-xs font-semibold text-slate-500 hover:underline">
            Close review
          </button>
        </div>
      )}
    </div>
  );
}