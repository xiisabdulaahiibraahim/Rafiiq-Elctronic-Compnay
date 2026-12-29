export default function About({ content }) {
  return (
    <section id="about" className="bg-blush">
      <div className="shell py-14 text-center">
        <h2 className="section-title">{content.title}</h2>
        <div aria-hidden="true" className="mx-auto mt-4 h-1 w-18 rounded-full bg-crimson" />
        <p className="mx-auto mt-7 max-w-[56rem] whitespace-pre-line text-lg leading-relaxed">{content.body}</p>
        {content.imageUrl && (
          <img
            src={content.imageUrl}
            alt={content.title}
            loading="lazy"
            className="mx-auto mt-6 w-full max-w-[333px] rounded-2xl"
          />
        )}
      </div>
    </section>
  );
}
