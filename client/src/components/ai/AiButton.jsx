import { Loader2, Sparkles } from 'lucide-react';

export default function AiButton({ loading = false, disabled = false, children, ...rest }) {
  return (
    <button
      type="button"
      disabled={loading || disabled}
      className="inline-flex items-center gap-1.5 rounded-lg bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition-colors hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-50"
      {...rest}
    >
      {loading ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
      {children}
    </button>
  );
}