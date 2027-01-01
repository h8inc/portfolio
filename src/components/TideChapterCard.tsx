import { chapterById, type TideChapter } from '../case-studies/tide/chapters';
import { CaseCard } from './CaseBlocks';

export function TideChapterCard({ id }: { id: TideChapter['id'] }) {
  const c = chapterById(id);
  const screen = c.screen && `/tide-today/questions/${c.screen}`;
  return (
    <CaseCard
      href={c.href}
      label={`Tide · ${c.name}`}
      title={c.title}
      stat={c.stat}
      statLabel={c.statLabel}
      summary={c.summary}
      panel="#BDEED5"
      image={screen && `${screen}.webp`}
      shippedImage={screen && `${screen}-shipped.webp`}
    />
  );
}
