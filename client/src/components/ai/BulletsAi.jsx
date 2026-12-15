import { useState } from 'react';
import AiButton from './AiButton.jsx';
import { AiError, AiResult } from './AiResult.jsx';
import useAiAction from '../../hooks/useAiAction.js';
import { fixGrammar, improveBullets, writeProjectBullets } from '../../lib/aiApi.js';

const toLines = (text) =>
  text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

// AI tools under one experience entry (kind="experience") or project (kind="project")
export default function BulletsAi({ kind, item, targetRole, onApply }) {
  const isProject = kind === 'project';
  const bullets = (item.bullets || []).map((b) => b.trim()).filter(Boolean);
  const [mode, setMode] = useState('');

  const ai = useAiAction(async (m) => {
    if (m === 'improve') {
      const { bullets: out } = await improveBullets({
        bullets,
        role: item.role,
        company: item.company,
        targetRole: targetRole.trim(),
      });
      return { title: 'Improved bullets', lines: out, notes: [] };
    }
    if (m === 'write') {
      const { bullets: out } = await writeProjectBullets({
        name: item.name,
        techStack: item.techStack,
        notes: bullets.join('\n'),
      });
      return { title: 'Suggested description', lines: out, notes: [] };
    }
    const { text, changes } = await fixGrammar(bullets.join('\n'));
    return { title: 'Grammar fixes', lines: toLines(text), notes: changes };
  });

  const run = (m) => {
    setMode(m);
    ai.start(m);
  };

  const canWrite = Boolean(item.name?.trim()) && (Boolean(item.techStack?.trim()) || bullets.length > 0);

  return (
    <div className="mt-3 space-y-2">
      <div className="flex flex-wrap gap-2">
        {isProject && (
          <AiButton
            loading={ai.loading && mode === 'write'}
            disabled={ai.loading || !canWrite}
            title={canWrite ? '' : 'Add a project name and tech stack or notes first'}
            onClick={() => run('write')}
          >
            Write with AI
          </AiButton>
        )}
        <AiButton
          loading={ai.loading && mode === 'improve'}
          disabled={ai.loading || bullets.length === 0}
          title={bullets.length ? '' : 'Add a few rough bullet points first'}
          onClick={() => run('improve')}
        >
          Improve bullets
        </AiButton>
        <AiButton
          loading={ai.loading && mode === 'grammar'}
          disabled={ai.loading || bullets.length === 0}
          onClick={() => run('grammar')}
        >
          Fix grammar
        </AiButton>
      </div>

      <AiError message={ai.error} onDismiss={ai.clear} />

      {ai.result && (
        <AiResult
          title={ai.result.title}
          notes={ai.result.notes}
          onDiscard={ai.clear}
          onApply={() => {
            onApply(ai.result.lines);
            ai.clear();
          }}
        >
          <ul className="list-disc space-y-1 pl-5">
            {ai.result.lines.map((line, i) => (
              <li key={i}>{line}</li>
            ))}
          </ul>
        </AiResult>
      )}
    </div>
  );
}