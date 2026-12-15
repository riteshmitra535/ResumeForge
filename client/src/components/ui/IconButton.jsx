export default function IconButton({ label, danger = false, className = '', children, ...rest }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        danger ? 'hover:bg-red-50 hover:text-red-600' : 'hover:bg-slate-200/70 hover:text-slate-800'
      } ${className}`}
      {...rest}
    >
      {children}
    </button>
  );
}