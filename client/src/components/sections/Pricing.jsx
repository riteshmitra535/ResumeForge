import { Check } from 'lucide-react';
import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import { plans } from '../../data/content.js';

export default function Pricing() {
  return (
    <section id="pricing" className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Pricing"
          title="Simple plans that grow with you"
          description="Start free. Upgrade when you need more power."
        />

        <div className="mx-auto mt-14 grid max-w-5xl gap-6 md:grid-cols-3">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl p-8 transition-all duration-300 hover:-translate-y-1 ${
                plan.highlighted
                  ? 'bg-gradient-to-b from-violet-600 to-purple-700 text-white shadow-glow'
                  : 'bg-white shadow-card ring-1 ring-slate-200'
              }`}
            >
              {plan.highlighted && (
                <span className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1 text-xs font-bold text-violet-700 shadow">
                  Most popular
                </span>
              )}

              <h3 className="text-lg font-semibold">{plan.name}</h3>
              <p className={`mt-1 text-sm ${plan.highlighted ? 'text-violet-100' : 'text-slate-500'}`}>
                {plan.description}
              </p>

              <p className="mt-6 flex items-baseline gap-1">
                <span className="text-4xl font-extrabold">{plan.price}</span>
                <span className={`text-sm ${plan.highlighted ? 'text-violet-200' : 'text-slate-500'}`}>
                  {plan.period}
                </span>
              </p>

              <ul className="mt-6 flex-1 space-y-3 text-sm">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check
                      size={18}
                      className={`mt-0.5 shrink-0 ${plan.highlighted ? 'text-violet-200' : 'text-violet-600'}`}
                    />
                    {f}
                  </li>
                ))}
              </ul>

              <Button
                to="/signup"
                variant={plan.highlighted ? 'light' : 'secondary'}
                className="mt-8 w-full"
              >
                {plan.cta}
              </Button>
            </div>
          ))}
        </div>

        <p className="mt-8 text-center text-xs text-slate-400">
          Prices shown are placeholders for this portfolio demo.
        </p>
      </Container>
    </section>
  );
}