export default function SectionHeading({ content, className = '' }) {
  return (
    <div className={className}>
      <h2 className="section-title">{content.title}</h2>
      {content.intro && <p className="mt-4 max-w-xl text-lg leading-relaxed text-muted">{content.intro}</p>}
    </div>
  );
}
