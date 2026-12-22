import { typography } from '../design/typography';

/** Opening of a lens page (/design, /growth). Kept short on purpose, so the first case is on screen right away. */
export function LensHero({ title, intro }: { title: string; intro: string }) {
  return (
    <section className="w-full px-4 sm:px-6 lg:px-8 pt-7 pb-6 sm:pb-8">
      <div className="mx-auto max-w-4xl rounded-[2rem] bg-[#FAF7F0] content-card-shell px-5 sm:px-10 py-5 sm:py-7 text-center">
        <h1 className={`${typography.h1.className} text-balance`} style={typography.h1.style}>
          {title}
        </h1>
        <p className={`${typography.subheader.className} mx-auto mt-2 max-w-2xl text-pretty`} style={typography.subheader.style}>
          {intro}
        </p>
      </div>
    </section>
  );
}
