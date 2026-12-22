import { useMemo } from 'react';
import { TidePerformanceChart } from './TidePerformanceChart';

/** Yearly revenue and sign-up series behind the hero chart (June 2023 to June 2026, when I left). */
function useTideSeries() {
  // Tide ARR trajectory
  const { tideData, activationMilestones } = useMemo(() => {
    const leftTide = new Date('2026-06-30');

    const arrMilestones = [
      { date: new Date('2023-06-01'), value: 0 }, // joining point
      { date: new Date('2024-06-01'), value: 900_000 }, // Q2 2024: first freemium release
      { date: new Date('2024-09-01'), value: 2_000_000 }, // Q3 2024: decoupled insights + tax
      { date: new Date('2025-04-01'), value: 4_000_000 },
      { date: new Date('2025-07-01'), value: 8_000_000 }, // Q2 2025: Admin IA redesign
      { date: leftTide, value: 12_000_000 }
    ];

    const activationMilestones = [
      { date: new Date('2023-06-01'), value: 0.95 },
      { date: new Date('2024-06-01'), value: 1.6 },
      { date: new Date('2024-09-01'), value: 3.8 },
      { date: new Date('2025-04-01'), value: 3.8 },
      { date: new Date('2025-07-01'), value: 22.2 },
      { date: leftTide, value: 22.2 }
    ];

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
 * Live accounting revenue chart for the Tide heroes, edge to edge at the bottom of the card.
 * Moving over it (or dragging on a phone) travels through time: revenue and sign-up rate update as you go.
 */
export function TideHeroChart() {
  const { tideData, activationMilestones } = useTideSeries();
  return (
    <div className="mt-6 h-60 w-full">
      <TidePerformanceChart data={tideData} activationMilestones={activationMilestones} />
    </div>
  );
}
