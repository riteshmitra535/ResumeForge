import { Link } from 'react-router-dom';
import { FileText } from 'lucide-react';

export default function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2 text-lg font-bold tracking-tight">
      <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-500 to-purple-700 text-white shadow-sm">
        <FileText size={18} />
      </span>
      <span>
        Resume<span className="text-violet-600">Forge</span>
      </span>
    </Link>
  );
}