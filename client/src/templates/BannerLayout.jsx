import { ContactLine, SectionBody, SectionTitle } from './blocks.jsx';
import { getContent, orderSections, titleFor } from './helpers.js';

export default function BannerLayout({ resume, theme }) {
  const p = resume.personal;
  const order = orderSections(resume.sectionOrder, theme.pin);

  return (
    <div className={`${theme.font} min-h-[1123px] text-[13px] leading-snug text-slate-800`}>
      <header className="px-12 py-9 text-white" style={{ backgroundColor: theme.accent }}>
        <h1 className="text-[32px] font-extrabold leading-tight tracking-tight">
          {p.fullName || 'Your Name'}
        </h1>
        {p.headline && <p className="mt-0.5 text-[15px] font-medium opacity-90">{p.headline}</p>}
        <ContactLine personal={p} className="mt-3 text-[12px] opacity-90" />
      </header>

      <div className="px-12 pb-11 pt-2">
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
    </div>
  );
}