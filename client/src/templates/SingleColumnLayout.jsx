import { ContactLine, SectionBody, SectionTitle } from './blocks.jsx';
import { getContent, orderSections, titleFor } from './helpers.js';

export default function SingleColumnLayout({ resume, theme }) {
  const p = resume.personal;
  const center = theme.align === 'center';
  const order = orderSections(resume.sectionOrder, theme.pin);

  return (
    <div className={`${theme.font} px-12 py-11 text-[13px] leading-snug text-slate-800`}>
      <header
        className={`${center ? 'text-center' : ''} ${theme.headerRule ? 'border-b-2 pb-4' : ''}`}
        style={theme.headerRule ? { borderColor: theme.accent } : undefined}
      >
        <h1 className="text-[32px] font-extrabold leading-tight tracking-tight text-slate-900">
          {p.fullName || 'Your Name'}
        </h1>
        {p.headline && (
          <p style={{ color: theme.accent }} className="mt-0.5 text-[15px] font-medium">
            {p.headline}
          </p>
        )}
        <ContactLine personal={p} className="mt-2 text-slate-500" />
      </header>

      {order.map((key) => {
        const data = getContent(key, resume);
        if (!data) return null;
        return (
          <section key={key} className="mt-5">
            <SectionTitle theme={theme}>{titleFor(key, theme)}</SectionTitle>
            <div className="mt-2">
              <SectionBody type={key} data={data} theme={theme} />
            </div>
          </section>
        );
      })}
    </div>
  );
}