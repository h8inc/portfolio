import { chapterById, type TideChapter } from '../case-studies/tide/chapters';
import { CaseCard } from './CaseBlocks';

export function TideChapterCard({ id }: { id: TideChapter['id'] }) {
  const c = chapterById(id);
  return (
    <CaseCard href={c.href} label={`Tide · ${c.name}`} title={c.title} stat={c.stat} statLabel={c.statLabel} summary={c.summary} image={c.screens?.[0].src} />
  );
}
