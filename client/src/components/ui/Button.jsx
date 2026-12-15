import { Link } from 'react-router-dom';

const base =
  'inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2';

const variants = {
  primary: 'bg-violet-600 text-white shadow-sm hover:bg-violet-700 hover:shadow-glow',
  secondary:
    'bg-white text-slate-900 ring-1 ring-slate-200 hover:text-violet-700 hover:ring-violet-300',
  ghost: 'text-slate-700 hover:bg-slate-100',
  light: 'bg-white text-violet-700 hover:bg-violet-50',
};

const sizes = {
  md: 'px-4 py-2 text-sm',
  lg: 'px-6 py-3 text-base',
};

// Renders a router <Link> when `to` is passed, <a> when `href` is passed,
// otherwise a <button>.
export default function Button({
  variant = 'primary',
  size = 'md',
  to,
  href,
  className = '',
  children,
  ...rest
}) {
  const classes = `${base} ${variants[variant]} ${sizes[size]} ${className}`;

  if (to)
    return (
      <Link to={to} className={classes} {...rest}>
        {children}
      </Link>
    );
  if (href)
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}