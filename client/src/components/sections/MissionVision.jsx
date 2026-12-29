export default function MissionVision({ content }) {
  const cards = [
    [content.missionTitle, content.mission],
    [content.visionTitle, content.vision],
  ].filter(([title, text]) => title || text);
  return (
    <section id="mission" className="shell py-16">
      <h2 className="section-title">{content.title}</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-2">
        {cards.map(([title, text]) => (
          <article key={title} className="rounded-2xl bg-blush p-5">
            <h3 className="text-[1.17rem] font-extrabold leading-tight text-crimson">{title}</h3>
            <p className="whitespace-pre-line leading-relaxed">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
