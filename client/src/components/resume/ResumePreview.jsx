import { Mail, MapPin, Phone, Sparkles, Target } from 'lucide-react';

const skills = ['React', 'Node.js', 'MongoDB', 'Express', 'Tailwind'];

function SectionTitle({ children }) {
  return (
    <h4 className="mb-2 border-b border-violet-100 pb-1 text-[10px] font-bold uppercase tracking-widest text-violet-700">
      {children}
    </h4>
  );
}

// A resume "document" built purely with HTML + Tailwind. Sample data only.
export default function ResumePreview() {
  return (
    <div className="relative mx-auto w-full max-w-md">
      {/* Soft glow behind the card */}
      <div className="absolute -inset-4 -z-10 rounded-[2rem] bg-gradient-to-tr from-violet-200 via-purple-100 to-fuchsia-100 opacity-70 blur-2xl" />

      <div className="rounded-2xl bg-white p-6 shadow-glow ring-1 ring-slate-200 sm:p-8">
        <div className="border-b border-slate-100 pb-4">
          <h3 className="text-xl font-extrabold tracking-tight text-slate-900">Aarav Sharma</h3>
          <p className="text-sm font-medium text-violet-600">Full-Stack Developer</p>
          <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
            <span className="flex items-center gap-1"><Mail size={11} /> aarav@email.com</span>
            <span className="flex items-center gap-1"><Phone size={11} /> +91 98765 43210</span>
            <span className="flex items-center gap-1"><MapPin size={11} /> Kolkata, IN</span>
          </div>
        </div>

        <div className="mt-4 space-y-4">
          <div>
            <SectionTitle>Summary</SectionTitle>
            <p className="text-[11px] leading-relaxed text-slate-600">
              Computer science student building scalable MERN applications with a focus on clean
              architecture, performance and user experience.
            </p>
          </div>

          <div>
            <SectionTitle>Experience</SectionTitle>
            <div className="flex items-baseline justify-between">
              <p className="text-xs font-semibold text-slate-800">Web Development Intern</p>
              <p className="text-[10px] text-slate-400">2025 – Present</p>
            </div>
            <ul className="mt-1 list-disc space-y-1 pl-4 text-[11px] text-slate-600">
              <li>Built REST APIs with Express and MongoDB serving 5k+ requests daily.</li>
              <li>Cut page load time by 40% through code splitting and caching.</li>
            </ul>
          </div>

          <div>
            <SectionTitle>Skills</SectionTitle>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((s) => (
                <span
                  key={s}
                  className="rounded-md bg-violet-50 px-2 py-0.5 text-[10px] font-medium text-violet-700"
                >
                  {s}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Floating chips */}
      <div className="absolute -left-2 top-40 hidden animate-float items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-card ring-1 ring-slate-100 sm:flex lg:-left-10">
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-100 text-violet-600">
          <Sparkles size={14} />
        </span>
        <div>
          <p className="text-xs font-semibold text-slate-800">AI suggestion</p>
          <p className="text-[10px] text-slate-500">Add measurable impact</p>
        </div>
      </div>

      <div
        className="absolute -right-2 bottom-12 hidden animate-float items-center gap-2 rounded-xl bg-white px-3 py-2 shadow-card ring-1 ring-slate-100 sm:flex lg:-right-8"
        style={{ animationDelay: '1.5s' }}
      >
        <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-100 text-emerald-600">
          <Target size={14} />
        </span>
        <div>
          <p className="text-xs font-semibold text-slate-800">Est. ATS match: 86%</p>
          <p className="text-[10px] text-slate-500">Sample illustration</p>
        </div>
      </div>
    </div>
  );
}