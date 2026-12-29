import SectionHeading from './SectionHeading.jsx';

export default function Team({ content, items }) {
  if (!items.length) return null;
  return (
    <section id="team" className="shell py-16">
      <SectionHeading content={content} />
      <ul className="mt-6 grid gap-4 min-[30rem]:grid-cols-2 lg:grid-cols-4">
        {items.map((member) => (
          <li key={member.id} className="rounded-2xl border-b-4 border-crimson bg-blush p-5 text-center">
            {member.photoUrl ? (
              <img
                src={member.photoUrl}
                alt={`Portrait of ${member.name}`}
                loading="lazy"
                className="mx-auto size-24 rounded-full object-cover"
              />
            ) : (
              <span
                aria-hidden="true"
                className="mx-auto grid size-24 place-items-center rounded-full bg-crimson text-[2rem] font-extrabold uppercase text-white"
              >
                {[...member.name][0]}
              </span>
            )}
            <h3 className="mt-3 break-words text-[1.17rem] font-extrabold leading-tight text-crimson">{member.name}</h3>
            <p className="leading-relaxed">{member.skill}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
