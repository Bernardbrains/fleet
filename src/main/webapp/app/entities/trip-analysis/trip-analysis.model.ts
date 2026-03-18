export interface ITripAnalysis {
  id: number;
  deviationDistance?: number | null;
  deviationTime?: number | null;
  efficiencyScore?: number | null;
  fuelEfficiency?: number | null;
  riskScore?: number | null;
  expectedVsActualScore?: number | null;
}

export type NewTripAnalysis = Omit<ITripAnalysis, 'id'> & { id: null };
