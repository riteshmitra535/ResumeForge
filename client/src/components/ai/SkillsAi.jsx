import { useState } from 'react';
import AiButton from './AiButton.jsx';
import { AiError, AiResult } from './AiResult.jsx';
import useAiAction from '../../hooks/useAiAction.js';
import { suggestSkills } from '../../lib/aiApi.js';

export default function SkillsAi({ resumeId, targetRole, ensureSaved, onAdd }) {
  const [skipped, setSkipped] = useState(() => new Set()); // chips the user clicked off

  const ai = useAiAction(async () => {
    if (!(await ensureSaved())) throw new Error('Fix the save error first, then try again.');
    const { groups } = await suggestSkills(resumeId, targetRole.trim());
    setSkipped(new Set());
    return groups;
  });

  const keyOf = (category, item) => `${category}::${item}`;
  const toggle = (key) =>
    setSkipped((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });

  const apply = () => {
    const chosen = ai.result
      .map((g) => ({ category: g.category, items: g.items.filter((i) => !skipped.has(keyOf(g.category, i))) }))
      .filter((g) => g.items.length);
    if (chosen.length) onAdd(chosen);
    ai.clear();
  };

  return (
    <div className="space-y-2">
      <AiButton loading={ai.loading} disabled={ai.loading} onClick={() => ai.start()}>
        Suggest skills
      </AiButton>

      <AiError message={ai.error} onDismiss={ai.clear} />

      {ai.result && (
        <AiResult
          title="Suggested skills"
          applyLabel="Add selected"
          notes={['Click a skill to deselect it. Only add skills you genuinely have.']}
          onDiscard={ai.clear}
          onApply={apply}
        >
          <div className="space-y-2">
            {ai.result.map((g) => (
              <div key={g.category}>
                <p className="text-xs font-semibold text-slate-600">{g.category}</p>
                <div className="mt-1 flex flex-wrap gap-1.5">
                  {g.items.map((item) => {
                    const off = skipped.has(keyOf(g.category, item));
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggle(keyOf(g.category, item))}
                        aria-pressed={!off}
                        className={`rounded-md px-2 py-0.5 text-xs font-medium ${
                          off ? 'bg-slate-100 text-slate-400 line-through' : 'bg-violet-100 text-violet-700'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </AiResult>
      )}
    </div>
  );
}