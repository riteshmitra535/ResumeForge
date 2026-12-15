import { ContactStack, SectionBody, SectionTitle } from './blocks.jsx';
import { getContent, orderSections, titleFor } from './helpers.js';

// These sections live in the narrow left column; everything else goes in the main column.
const SIDE_SECTIONS = ['skills', 'languages', 'certifications'];

export default function SidebarLayout({ resume, theme }) {
  const p = resume.personal;
  const order = orderSections(resume.sectionOrder, theme.pin);
  const sideKeys = order.filter((k) => SIDE_SECTIONS.includes(k));
  const mainKeys = order.filter((k) => !SIDE_SECTIONS.includes(k));
  const dark = theme.sidebarDark;

  const initials =
    (p.fullName || 'You')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0].toUpperCase())
      .join('') || 'Y';

  return (
    <div
      className={`${theme.font} flex min-h-[1123px] text-[13px] leading-snug text-slate-800`}
      style={{
        background: `linear-gradient(to right, ${theme.sidebarBg} 250px, #ffffff 250px)`,
      }}
    >
      <aside
        className={`w-[250px] shrink-0 space-y-6 px-6 py-11 ${dark ? 'text-white' : 'text-slate-800'}`}
      >
        <div
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full text-xl font-bold"
          style={
            dark
              ? { backgroundColor: '#ffffff', color: theme.sidebarBg }
              : { backgroundColor: theme.accent, color: '#ffffff' }
          }
        >
          {initials}
        </div>

        <div>
          <SectionTitle variant="side" theme={theme}>
            Contact
          </SectionTitle>
          <ContactStack personal={p} className="mt-2" />
        </div>

        {sideKeys.map((key) => {
          const data = getContent(key, resume);
          if (!data) return null;
          return (
            <div key={key}>
              <SectionTitle variant="side" theme={theme}>
                {titleFor(key, theme)}
              </SectionTitle>
              <div className="mt-2">
                <SectionBody type={key} data={data} variant="side" theme={theme} />
              </div>
            </div>
          );
        })}
      </aside>

      <main className="flex-1 px-9 py-11">
        <h1 className="text-[30px] font-extrabold leading-tight tracking-tight text-slate-900">
          {p.fullName || 'Your Name'}
        </h1>
        {p.headline && (
          <p style={{ color: theme.accent }} className="mt-0.5 text-[15px] font-medium">
            {p.headline}
          </p>
        )}

        {mainKeys.map((key) => {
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
      </main>
    </div>
  );
}