// A4 cover letter. The salutation and layout are built here; only the body is user/AI text.
export default function CoverLetterDocument({ letter }) {
  const s = letter.sender || {};
  const contact = [s.email, s.phone, s.location].filter(Boolean).join('  •  ');
  const paragraphs = (letter.body || '')
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const greeting = `Dear ${letter.hiringManager?.trim() || 'Hiring Manager'},`;

  return (
    <div className="font-sans px-16 py-14 text-[13.5px] leading-relaxed text-slate-800">
      <header className="border-b-2 border-violet-600 pb-3">
        <h1 className="text-[26px] font-extrabold leading-tight tracking-tight text-slate-900">
          {s.name || 'Your Name'}
        </h1>
        {contact && <p className="mt-1 text-slate-500">{contact}</p>}
      </header>

      <div className="mt-8 space-y-0.5">
        {letter.date && <p className="mb-5 text-slate-500">{letter.date}</p>}
        {letter.hiringManager && <p className="font-semibold">{letter.hiringManager}</p>}
        {letter.companyName && <p>{letter.companyName}</p>}
      </div>

      {letter.jobTitle && (
        <p className="mt-5 font-semibold text-slate-900">Re: {letter.jobTitle}</p>
      )}

      <p className="mt-5">{greeting}</p>

      <div className="mt-4 space-y-3.5">
        {paragraphs.length ? (
          paragraphs.map((p, i) => (
            <p key={i} className="whitespace-pre-line">
              {p}
            </p>
          ))
        ) : (
          <p className="text-slate-400">Your letter will appear here.</p>
        )}
      </div>

      <div className="mt-8">
        <p>{letter.closing || 'Sincerely,'}</p>
        <p className="mt-6 font-semibold">{s.name}</p>
      </div>
    </div>
  );
}