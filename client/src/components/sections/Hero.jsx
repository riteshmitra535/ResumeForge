import { ArrowRight, Check, Sparkles } from 'lucide-react';
import Container from '../ui/Container.jsx';
import Button from '../ui/Button.jsx';
import ResumePreview from '../resume/ResumePreview.jsx';

export default function Hero() {
  return (
    <section id="hero" className="relative overflow-hidden">
      {/* Background decoration */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-40 left-1/2 h-[28rem] w-[28rem] -translate-x-1/2 rounded-full bg-violet-200/50 blur-3xl" />
        <div className="absolute right-0 top-40 h-72 w-72 rounded-full bg-fuchsia-100/60 blur-3xl" />
      </div>

      <Container className="grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-2 lg:py-28">
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full border border-violet-200 bg-white px-3 py-1 text-xs font-semibold text-violet-700 shadow-sm">
            <Sparkles size={14} /> AI-powered career documents
          </span>

          <h1 className="mt-6 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-6xl">
            Build a resume that{' '}
            <span className="bg-gradient-to-r from-violet-600 to-fuchsia-500 bg-clip-text text-transparent">
              gets you hired
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-xl text-lg text-slate-600 lg:mx-0">
            Create professional resumes, CVs and cover letters in minutes. Let AI polish your
            writing and check how well you match the job.
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            <Button to="/signup" size="lg">
              Start building free <ArrowRight size={18} />
            </Button>
            <Button href="#templates" variant="secondary" size="lg">
              Browse templates
            </Button>
          </div>

          <ul className="mt-8 flex flex-wrap justify-center gap-x-6 gap-y-2 text-sm text-slate-500 lg:justify-start">
            {['No credit card required', 'ATS-friendly designs', 'Export to PDF'].map((t) => (
              <li key={t} className="flex items-center gap-1.5">
                <Check size={16} className="text-violet-600" /> {t}
              </li>
            ))}
          </ul>
        </div>

        <ResumePreview />
      </Container>
    </section>
  );
}