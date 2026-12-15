import AiButton from './AiButton.jsx';
import { AiError, AiResult } from './AiResult.jsx';
import useAiAction from '../../hooks/useAiAction.js';
import { fixGrammar, generateSummary } from '../../lib/aiApi.js';

export default function SummaryAi({ resumeId, summary, targetRole, ensureSaved, onApply }) {
  const ai = useAiAction(async (mode) => {
    if (mode === 'write') {
      // The server writes from the saved copy, so save first
      if (!(await ensureSaved())) throw new Error('Fix the save error first, then try again.');
      const { summary: text } = await generateSummary(resumeId, targetRole.trim());
      return { title: 'AI-written summary', text, notes: [] };
    }
    const { text, changes } = await fixGrammar(summary);
    return { title: 'Grammar fixes', text, notes: changes };
  });

  const hasText = summary.trim().length > 0;

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2">
        <AiButton loading={ai.loading} disabled={ai.loading} onClick={() => ai.start('write')}>
          {hasText ? 'Rewrite with AI' : 'Write with AI'}
        </AiButton>
        <AiButton
          disabled={ai.loading || !hasText}
          title={hasText ? '' : 'Write something first'}
          onClick={() => ai.start('grammar')}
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
            onApply(ai.result.text);
            ai.clear();
          }}
        >
          <p className="whitespace-pre-line leading-relaxed">{ai.result.text}</p>
        </AiResult>
      )}
    </div>
  );
}