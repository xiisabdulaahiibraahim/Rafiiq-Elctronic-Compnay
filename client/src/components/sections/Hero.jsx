import Button from '../ui/Button.jsx';
import { whatsappLink } from '../../lib/site.js';

export default function Hero({ content, contact, projectsVisible }) {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="shell relative z-10 pb-12 pt-14 md:pb-20 md:pt-20">
        <h1 className="max-w-[11em] text-[clamp(2.6rem,1.2rem+5.2vw,4.55rem)] font-extrabold leading-[1.12] tracking-[-0.005em] text-crimson md:max-w-[8.5em] md:whitespace-pre-line">
          {content.headline}
        </h1>
        {content.subheadline && (
          <p className="mt-6 max-w-md leading-relaxed md:max-w-[50%] lg:max-w-none">{content.subheadline}</p>
        )}
        <div className="mt-4 flex flex-wrap gap-2">
          {projectsVisible && <Button href="#projects">{content.primaryCta}</Button>}
          <Button href={whatsappLink(contact.whatsapp)} variant="secondary">
            {content.secondaryCta}
          </Button>
        </div>
      </div>
      <div className="hero-panel h-44 md:absolute md:inset-y-0 md:right-0 md:h-auto md:w-[45.5%]">
        {content.imageUrl && <img src={content.imageUrl} alt="" className="size-full object-cover" />}
      </div>
    </section>
  );
}
