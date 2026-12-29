import SectionHeading from './SectionHeading.jsx';
import Placeholder from '../ui/Placeholder.jsx';

export default function Projects({ content, items }) {
  if (!items.length) return null;
  return (
    <section id="projects" className="bg-blush">
      <div className="shell py-16">
        <SectionHeading content={content} />
        <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {items.map((item) => (
            <li key={item.id} className="overflow-hidden rounded-2xl bg-white">
              <div className="aspect-[408/184]">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={`${item.title}, ${item.tagline}`}
                    loading="lazy"
                    className="size-full object-cover"
                  />
                ) : (
                  <Placeholder label="Project image placeholder" />
                )}
              </div>
              <div className="px-5 pb-5 pt-3.5">
                <h3 className="text-[1.17rem] font-extrabold leading-tight text-crimson">{item.title}</h3>
                <p>{item.tagline}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
