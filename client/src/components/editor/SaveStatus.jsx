import { AlertCircle, Check, Loader2 } from 'lucide-react';

export default function SaveStatus({ status }) {
  if (status === 'saving')
    return (
      <span className="flex items-center gap-1.5 text-xs text-slate-500">
        <Loader2 size={14} className="animate-spin" /> Saving…
      </span>
    );
  if (status === 'unsaved') return <span className="text-xs text-slate-500">Unsaved changes</span>;
  if (status === 'error')
    return (
      <span className="flex items-center gap-1.5 text-xs text-red-600">
        <AlertCircle size={14} /> Not saved
      </span>
    );
  return (
    <span className="flex items-center gap-1.5 text-xs text-emerald-600">
      <Check size={14} /> Saved
    </span>
  );
}