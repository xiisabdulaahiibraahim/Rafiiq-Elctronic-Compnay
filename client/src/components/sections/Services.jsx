import SectionHeading from './SectionHeading.jsx';
import { ServiceIcon } from '../../lib/icons.jsx';

export default function Services({ content, items }) {
  if (!items.length) return null;
  return (
    <section id="services" className="shell py-16">
      <SectionHeading content={content} />
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl bg-blush px-5 pb-6 pt-7">
            <ServiceIcon name={item.icon} size={32} />
            <h3 className="mt-1.5 text-[1.17rem] font-extrabold leading-tight text-crimson">{item.title}</h3>
            <p className="leading-relaxed">{item.description}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
