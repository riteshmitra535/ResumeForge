import { ArrowRight } from 'lucide-react';
import Container from '../ui/Container.jsx';
import Button from '../ui/Button.jsx';

export default function CTA() {
  return (
    <section className="pb-20 sm:pb-24">
      <Container>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-violet-600 via-purple-600 to-fuchsia-600 px-6 py-16 text-center shadow-glow sm:px-12">
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-10 h-64 w-64 rounded-full bg-white/10 blur-2xl" />

          <h2 className="relative text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Ready to build your best resume?
          </h2>
          <p className="relative mx-auto mt-4 max-w-xl text-violet-100">
            Join ResumeForge and create a standout career document today. Free to start.
          </p>
          <div className="relative mt-8 flex justify-center">
            <Button to="/signup" variant="light" size="lg">
              Create my resume <ArrowRight size={18} />
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}