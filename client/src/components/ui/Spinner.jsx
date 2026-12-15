import { Loader2 } from 'lucide-react';

export default function Spinner({ fullPage = false }) {
  const icon = <Loader2 className="animate-spin text-violet-600" size={28} aria-label="Loading" />;
  if (!fullPage) return icon;
  return <div className="flex min-h-screen items-center justify-center">{icon}</div>;
}