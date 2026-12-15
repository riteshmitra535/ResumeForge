import Container from '../ui/Container.jsx';
import SectionHeading from '../ui/SectionHeading.jsx';
import Button from '../ui/Button.jsx';
import TemplateThumbnail from '../resume/TemplateThumbnail.jsx';
import { templates } from '../../data/content.js';

export default function Templates() {
  return (
    <section id="templates" className="py-20 sm:py-24">
      <Container>
        <SectionHeading
          eyebrow="Templates"
          title="Designs for every career stage"
          description="Ten professionally designed templates. Switch any time, and your content follows."
        />

        <div className="mt-14 grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-5">
          {templates.map((t) => (
            <div key={t.id} className="group">
              <div className="relative rounded-xl bg-white p-2 shadow-card ring-1 ring-slate-100 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-glow">
                <TemplateThumbnail layout={t.layout} accent={t.accent} />
                <div className="absolute inset-2 flex items-end justify-center rounded-lg bg-gradient-to-t from-violet-900/70 to-transparent pb-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                  <Button to="/signup" variant="light" className="!px-3 !py-1.5 !text-xs">
                    Use template
                  </Button>
                </div>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-900">{t.name}</p>
              <p className="text-xs text-slate-500">{t.tag}</p>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}