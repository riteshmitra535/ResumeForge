const filled = (...values) =>
  values.some((v) => (typeof v === 'string' ? v.trim() : v && v.length));

const dateRange = (start, end, current) =>
  [start, current ? 'Present' : end].filter(Boolean).join(' – ');

function Block({ title, children }) {
  return (
    <section className="mt-4">
      <h4 className="border-b border-slate-300 pb-0.5 text-[10px] font-bold uppercase tracking-widest text-slate-700">
        {title}
      </h4>
      <div className="mt-1.5 space-y-2">{children}</div>
    </section>
  );
}

function Row({ left, right }) {
  return (
    <div className="flex items-baseline justify-between gap-3">
      <p className="text-xs font-semibold text-slate-900">{left}</p>
      {right && <p className="shrink-0 text-[10px] text-slate-400">{right}</p>}
    </div>
  );
}

function Bullets({ items }) {
  const list = (items || []).filter((b) => b && b.trim());
  if (!list.length) return null;
  return (
    <ul className="mt-0.5 list-disc space-y-0.5 pl-4 text-[11px] text-slate-700">
      {list.map((b, i) => (
        <li key={i}>{b}</li>
      ))}
    </ul>
  );
}

function SectionView({ type, r }) {
  switch (type) {
    case 'summary':
      return r.summary.trim() ? (
        <Block title="Summary">
          <p className="text-[11px] leading-relaxed text-slate-700">{r.summary}</p>
        </Block>
      ) : null;

    case 'experience': {
      const items = r.experience.filter((i) => filled(i.role, i.company));
      if (!items.length) return null;
      return (
        <Block title="Experience">
          {items.map((i) => (
            <div key={i._id}>
              <Row left={i.role} right={dateRange(i.startDate, i.endDate, i.current)} />
              <p className="text-[11px] text-slate-500">
                {[i.company, i.location].filter(Boolean).join(' · ')}
              </p>
              <Bullets items={i.bullets} />
            </div>
          ))}
        </Block>
      );
    }

    case 'education': {
      const items = r.education.filter((i) => filled(i.school, i.degree));
      if (!items.length) return null;
      return (
        <Block title="Education">
          {items.map((i) => (
            <div key={i._id}>
              <Row
                left={[i.degree, i.field].filter(Boolean).join(', ')}
                right={dateRange(i.startDate, i.endDate)}
              />
              <p className="text-[11px] text-slate-500">
                {[i.school, i.location, i.grade].filter(Boolean).join(' · ')}
              </p>
            </div>
          ))}
        </Block>
      );
    }

    case 'skills': {
      const items = r.skills.filter((s) => filled(s.category, s.items));
      if (!items.length) return null;
      return (
        <Block title="Skills">
          {items.map((s) => (
            <p key={s._id} className="text-[11px] text-slate-700">
              {s.category && <span className="font-semibold">{s.category}: </span>}
              {s.items.filter(Boolean).join(', ')}
            </p>
          ))}
        </Block>
      );
    }

    case 'projects': {
      const items = r.projects.filter((p) => filled(p.name));
      if (!items.length) return null;
      return (
        <Block title="Projects">
          {items.map((p) => (
            <div key={p._id}>
              <Row left={p.name} right={p.link} />
              {p.techStack && <p className="text-[11px] italic text-slate-500">{p.techStack}</p>}
              <Bullets items={p.bullets} />
            </div>
          ))}
        </Block>
      );
    }

    case 'certifications': {
      const items = r.certifications.filter((c) => filled(c.name));
      if (!items.length) return null;
      return (
        <Block title="Certifications">
          {items.map((c) => (
            <div key={c._id}>
              <Row left={c.name} right={c.date} />
              {c.issuer && <p className="text-[11px] text-slate-500">{c.issuer}</p>}
            </div>
          ))}
        </Block>
      );
    }

    case 'achievements': {
      const items = r.achievements.filter((a) => filled(a.text));
      if (!items.length) return null;
      return (
        <Block title="Achievements">
          <Bullets items={items.map((a) => a.text)} />
        </Block>
      );
    }

    case 'languages': {
      const items = r.languages.filter((l) => filled(l.name));
      if (!items.length) return null;
      return (
        <Block title="Languages">
          <p className="text-[11px] text-slate-700">
            {items.map((l) => (l.level ? `${l.name} (${l.level})` : l.name)).join(' · ')}
          </p>
        </Block>
      );
    }

    default:
      return null;
  }
}

export default function ResumePaper({ resume }) {
  const p = resume.personal;
  const contact = [p.email, p.phone, p.location].filter(Boolean).join('  •  ');
  const links = p.links.filter((l) => filled(l.label, l.url));

  return (
    <div className="rounded-2xl bg-white p-6 shadow-card ring-1 ring-slate-200 sm:p-8">
      <header className="border-b border-slate-200 pb-3 text-center">
        <h3 className="text-xl font-extrabold tracking-tight text-slate-900">
          {p.fullName || 'Your Name'}
        </h3>
        {p.headline && <p className="text-xs font-medium text-violet-600">{p.headline}</p>}
        {contact && <p className="mt-1.5 text-[11px] text-slate-500">{contact}</p>}
        {links.length > 0 && (
          <p className="mt-0.5 text-[11px] text-slate-500">
            {links.map((l) => l.label || l.url).join('  •  ')}
          </p>
        )}
      </header>

      {resume.sectionOrder.map((key) => (
        <SectionView key={key} type={key} r={resume} />
      ))}
    </div>
  );
}