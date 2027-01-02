import { useMemo } from 'react';
import { ACCOUNTING, WHEN_I_LEFT } from './accounting';
import { TidePerformanceChart } from './TidePerformanceChart';

/** Yearly revenue and sign-up series behind the hero chart (June 2023 to June 2026, when I left). */
function useTideSeries() {
  // Tide ARR trajectory
  const { tideData, activationMilestones } = useMemo(() => {
    const arrMilestones = ACCOUNTING.map(({ date, revenue }) => ({ date: new Date(date), value: revenue }));
    const activationMilestones = ACCOUNTING.map(({ date, signUp }) => ({ date: new Date(date), value: signUp }));

    const approxWeekMs = 7 * 24 * 60 * 60 * 1000;
    const points: Array<{ date: Date; value: number }> = [];

    for (let i = 0; i < arrMilestones.length - 1; i++) {
      const start = arrMilestones[i];
      const end = arrMilestones[i + 1];
      const duration = end.date.getTime() - start.date.getTime();
      const steps = Math.max(2, Math.round(duration / approxWeekMs));

      for (let step = 0; step < steps; step++) {
        if (i > 0 && step === 0) continue; // avoid duplicate points at segment seams
        const t = step / (steps - 1);
        const date = new Date(start.date.getTime() + duration * t);
        const value = start.value + (end.value - start.value) * t;
        points.push({ date, value });
      }
    }

    const lastMilestone = arrMilestones[arrMilestones.length - 1];
    if (
      !points.length ||
      points[points.length - 1].date.getTime() !== lastMilestone.date.getTime()
    ) {
      points.push(lastMilestone);
    }

    return {
      tideData: points,
      activationMilestones
    };
  }, []);

  return { tideData, activationMilestones };
}

/**
 * Live revenue chart for the Tide heroes, edge to edge at the bottom of the card.
 * Moving over it (or dragging on a phone) travels through time: revenue and sign-up rate update as you go.
 * `lowOnPhones` keeps it short there, for pages where the work has to start on the first screen.
 */
export function TideHeroChart({ lowOnPhones = false }: { lowOnPhones?: boolean }) {
  const { tideData, activationMilestones } = useTideSeries();
  return (
    <div className={lowOnPhones ? 'mt-0 h-36 w-full sm:mt-6 sm:h-60' : 'mt-6 h-60 w-full'}>
      <TidePerformanceChart lowOnPhones={lowOnPhones} data={tideData} lastValue={WHEN_I_LEFT} activationMilestones={activationMilestones} />
    </div>
  );
}
