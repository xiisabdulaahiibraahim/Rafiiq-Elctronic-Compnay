import SectionHeading from './SectionHeading.jsx';

export default function OptionalList({ id, content, items }) {
  if (!items.length) return null;
  return (
    <section id={id} className="shell py-16">
      <SectionHeading content={content} />
      <ul className="mt-6 grid gap-4 min-[30rem]:grid-cols-2 lg:grid-cols-4">
        {items.map((item) => (
          <li key={item.id} className="rounded-2xl bg-blush p-5">
            <h3 className="text-[1.17rem] font-extrabold leading-tight text-crimson">{item.title}</h3>
            {item.description && <p className="leading-relaxed">{item.description}</p>}
          </li>
        ))}
      </ul>
    </section>
  );
}
