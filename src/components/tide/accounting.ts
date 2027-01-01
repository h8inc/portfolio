/** Tide's accounting product from June 2023, when I joined, to June 2026, when I left: revenue a year in £, and sign-up rate in %. */
export const ACCOUNTING = [
  { date: '2023-06-01', revenue: 0, signUp: 0.95 }, // joining point
  { date: '2024-06-01', revenue: 900_000, signUp: 1.6 }, // Q2 2024: first freemium release
  { date: '2024-09-01', revenue: 2_000_000, signUp: 3.8 }, // Q3 2024: decoupled insights + tax
  { date: '2025-04-01', revenue: 4_000_000, signUp: 3.8 },
  { date: '2025-07-01', revenue: 8_000_000, signUp: 22.2 }, // Q2 2025: Admin IA redesign
  { date: '2026-06-30', revenue: 12_000_000, signUp: 22.2 },
];
