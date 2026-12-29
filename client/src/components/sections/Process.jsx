import SectionHeading from './SectionHeading.jsx';

export default function Process({ content, items }) {
  if (!items.length) return null;
  return (
    <section id="process" className="shell py-16">
      <SectionHeading content={content} />
      <ol className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((item, index) => (
          <li key={item.id} className="rounded-2xl bg-blush px-5 pb-5 pt-6">
            <span className="block font-[Arial_Black,Arial,sans-serif] text-[2rem] font-black leading-10 text-crimson">
              {index + 1}
            </span>
            <h3 className="mt-1 text-[1.17rem] font-extrabold leading-tight text-crimson">{item.title}</h3>
            <p className="leading-relaxed">{item.description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
