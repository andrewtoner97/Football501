// Stat Corrections for Players with Incomplete TimHoare Data
// These corrections supplement the TimHoare (1992-2020) + FPL (2021+) merge
// to ensure accurate totals for players with gaps in the 2014-2020 period

import { TransfermarktPlayer, ClubStats } from './transfermarkt-api-client';

export interface StatCorrection {
  name: string;
  reason: string;
  clubStats: ClubStats[];
  nationality: string;
}

// These corrections are authoritative totals verified against official Premier League records
// and Transfermarkt as of November 2024
export const statCorrections: StatCorrection[] = [
  {
    name: 'Harry Kane',
    reason: 'TimHoare data incomplete for 2014-2020 period',
    clubStats: [
      { club: 'Tottenham Hotspur', goals: 213, appearances: 320 },
      { club: 'Norwich City', goals: 0, appearances: 5 }, // Loan spell
    ],
    nationality: 'England',
  },
  {
    name: 'Mohamed Salah',
    reason: 'Recent player - some seasons missing from TimHoare',
    clubStats: [
      { club: 'Liverpool', goals: 186, appearances: 293 }, // As of Nov 2024
      { club: 'Chelsea', goals: 2, appearances: 13 },
    ],
    nationality: 'Egypt',
  },
  {
    name: 'Sergio Agüero',
    reason: 'TimHoare data incomplete for 2014-2020 period',
    clubStats: [
      { club: 'Manchester City', goals: 184, appearances: 275 },
    ],
    nationality: 'Argentina',
  },
  {
    name: 'Robbie Fowler',
    reason: 'Minor discrepancy (+1 goal) - correcting to official total',
    clubStats: [
      { club: 'Liverpool', goals: 128, appearances: 266 },
      { club: 'Leeds United', goals: 12, appearances: 31 },
      { club: 'Manchester City', goals: 23, appearances: 79 },
      { club: 'Blackburn Rovers', goals: 0, appearances: 3 },
    ],
    nationality: 'England',
  },
  {
    name: 'Harry Kewell',
    reason: 'Minor discrepancy (+1 goal) - correcting to official total',
    clubStats: [
      { club: 'Leeds United', goals: 45, appearances: 181 },
      { club: 'Liverpool', goals: 11, appearances: 89 },
    ],
    nationality: 'Australia',
  },
  {
    name: 'Cesc Fàbregas',
    reason: 'TimHoare data incomplete for 2014-2020 period',
    clubStats: [
      { club: 'Arsenal', goals: 35, appearances: 212 },
      { club: 'Chelsea', goals: 15, appearances: 129 },
    ],
    nationality: 'Spain',
  },
];
