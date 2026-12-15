import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import { steps } from '../../data/content.js';

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="bg-slate-50 py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="How it works"
          title="From blank page to polished PDF in three steps"
        />

        <div className="relative mt-14 grid gap-8 md:grid-cols-3">
          {/* Connecting line (desktop only) */}
          <div className="absolute left-[16%] right-[16%] top-7 hidden h-px border-t-2 border-dashed border-violet-200 md:block" />

          {steps.map(({ icon: Icon, title, description }, index) => (
            <div key={title} className="relative text-center">
              <div className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500 to-purple-700 text-white shadow-glow">
                <Icon size={24} />
                <span className="absolute -right-2 -top-2 flex h-6 w-6 items-center justify-center rounded-full bg-white text-xs font-bold text-violet-700 ring-2 ring-violet-200">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-6 text-lg font-semibold text-slate-900">{title}</h3>
              <p className="mx-auto mt-2 max-w-xs text-sm text-slate-600">{description}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}