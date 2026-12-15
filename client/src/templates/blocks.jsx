import { contactParts, dateRange, has, prettyUrl, safeUrl } from './helpers.js';

// Clickable only for valid http(s) URLs; otherwise plain text.
export function Link({ url, children, className = '' }) {
  const href = safeUrl(url);
  if (!href) return <span className={className}>{children}</span>;
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={className}>
      {children}
    </a>
  );
}

export function ContactLine({ personal, className = '' }) {
  const parts = contactParts(personal);
  if (!parts.length) return null;
  return (
    <p className={className}>
      {parts.map((part, i) => (
        <span key={i}>
          {i > 0 && <span className="mx-1.5 opacity-50">•</span>}
          <Link url={part.url}>{part.text}</Link>
        </span>
      ))}
    </p>
  );
}

export function ContactStack({ personal, className = '' }) {
  const parts = contactParts(personal);
  if (!parts.length) return null;
  return (
    <div className={`space-y-1 ${className}`}>
      {parts.map((part, i) => (
        <p key={i} className="break-words">
          <Link url={part.url}>{part.text}</Link>
        </p>
      ))}
    </div>
  );
}

export function SectionTitle({ children, theme, variant = 'main' }) {
  const accent = theme.accent;

  if (variant === 'side') {
    return (
      <h2
        className="pb-1 text-[11px] font-bold uppercase tracking-[0.15em]"
        style={{ borderBottom: '1px solid rgba(127,127,127,0.35)' }}
      >
        {children}
      </h2>
    );
  }

  switch (theme.heading) {
    case 'bar':
      return (
        <h2
          style={{ borderColor: accent }}
          className="border-l-4 pl-2 text-[13px] font-bold uppercase tracking-wider text-slate-900"
        >
          {children}
        </h2>
      );
    case 'accent':
      return (
        <h2 style={{ color: accent }} className="text-[13px] font-bold uppercase tracking-[0.15em]">
          {children}
        </h2>
      );
    case 'minimal':
      return (
        <h2 className="text-[11px] font-semibold uppercase tracking-[0.25em] text-slate-500">
          {children}
        </h2>
      );
    case 'plain':
      return (
        <h2 className="text-[13px] font-bold uppercase tracking-wide text-slate-900">{children}</h2>
      );
    default: // 'rule'
      return (
        <h2
          style={{ borderColor: accent }}
          className="border-b-2 pb-1 text-[13px] font-bold uppercase tracking-wider text-slate-900"
        >
          {children}
        </h2>
      );
  }
}

function Bullets({ items }) {
  const list = (items || []).filter((b) => b && b.trim());
  if (!list.length) return null;
  return (
    <ul className="mt-1 list-disc space-y-0.5 pl-5">
      {list.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}

// Renders the body of one section. `data` comes from getContent().
// variant="side" is used inside sidebars, so it inherits the sidebar's text colour.
export function SectionBody({ type, data, variant = 'main', theme }) {
  const side = variant === 'side';
  const muted = side ? 'opacity-70' : 'text-slate-500';

  switch (type) {
    case 'summary':
      return <p className="whitespace-pre-line leading-relaxed">{data}</p>;

    case 'experience':
      return (
        <div className="space-y-3.5">
          {data.map((i) => (
            <div key={i._id}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">{i.role || i.company}</p>
                <p className={`shrink-0 text-[12px] ${muted}`}>
                  {dateRange(i.startDate, i.endDate, i.current)}
                </p>
              </div>
              {i.role && has(i.company, i.location) && (
                <p className={muted}>{[i.company, i.location].filter(Boolean).join(' · ')}</p>
              )}
              <Bullets items={i.bullets} />
            </div>
          ))}
        </div>
      );

    case 'education':
      return (
        <div className="space-y-2.5">
          {data.map((i) => {
            const title = [i.degree, i.field].filter(Boolean).join(', ') || i.school;
            const sub = [
              title === i.school ? '' : i.school,
              i.location,
              i.grade && `Grade: ${i.grade}`,
            ]
              .filter(Boolean)
              .join(' · ');
            return (
              <div key={i._id}>
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold">{title}</p>
                  <p className={`shrink-0 text-[12px] ${muted}`}>{dateRange(i.startDate, i.endDate)}</p>
                </div>
                {sub && <p className={muted}>{sub}</p>}
              </div>
            );
          })}
        </div>
      );

    case 'skills':
      return (
        <div className="space-y-1.5">
          {data.map((s) => {
            const items = s.items.filter(Boolean);
            if (side) {
              return (
                <div key={s._id}>
                  {s.category && <p className="font-semibold">{s.category}</p>}
                  <p className="opacity-90">{items.join(', ')}</p>
                </div>
              );
            }
            if (theme.skillStyle === 'chips') {
              return (
                <div key={s._id}>
                  {s.category && <p className="mb-1 font-semibold">{s.category}</p>}
                  <div className="flex flex-wrap gap-1.5">
                    {items.map((t, idx) => (
                      <span
                        key={idx}
                        className="rounded-md px-2 py-0.5 text-[12px] font-medium"
                        style={{ backgroundColor: `${theme.accent}1a`, color: theme.accent }}
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
              );
            }
            return (
              <p key={s._id}>
                {s.category && <span className="font-semibold">{s.category}: </span>}
                {items.join(', ')}
              </p>
            );
          })}
        </div>
      );

    case 'projects':
      return (
        <div className="space-y-3">
          {data.map((p) => (
            <div key={p._id}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">
                  <Link url={p.link}>{p.name}</Link>
                </p>
                {p.link && (
                  <p className={`shrink-0 text-[12px] ${muted}`}>{prettyUrl(p.link)}</p>
                )}
              </div>
              {p.techStack && <p className={`italic ${muted}`}>{p.techStack}</p>}
              <Bullets items={p.bullets} />
            </div>
          ))}
        </div>
      );

    case 'certifications':
      return (
        <div className="space-y-2">
          {data.map((c) => (
            <div key={c._id}>
              <div className="flex items-baseline justify-between gap-3">
                <p className="font-semibold">
                  <Link url={c.link}>{c.name}</Link>
                </p>
                {!side && c.date && <p className={`shrink-0 text-[12px] ${muted}`}>{c.date}</p>}
              </div>
              {(c.issuer || (side && c.date)) && (
                <p className={muted}>{[c.issuer, side ? c.date : ''].filter(Boolean).join(' · ')}</p>
              )}
            </div>
          ))}
        </div>
      );

    case 'achievements':
      return <Bullets items={data.map((a) => a.text)} />;

    case 'languages':
      return side ? (
        <div className="space-y-0.5">
          {data.map((l) => (
            <p key={l._id}>
              <span className="font-semibold">{l.name}</span>
              {l.level && <span className="opacity-70"> · {l.level}</span>}
            </p>
          ))}
        </div>
      ) : (
        <p>{data.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(' · ')}</p>
      );

    default:
      return null;
  }
}