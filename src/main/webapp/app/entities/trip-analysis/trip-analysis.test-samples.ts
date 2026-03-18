import { ITripAnalysis, NewTripAnalysis } from './trip-analysis.model';

export const sampleWithRequiredData: ITripAnalysis = {
  id: 21396,
};

export const sampleWithPartialData: ITripAnalysis = {
  id: 23803,
  deviationDistance: 31291.13,
  deviationTime: 27254.91,
  expectedVsActualScore: 11576.56,
};

export const sampleWithFullData: ITripAnalysis = {
  id: 29249,
  deviationDistance: 31945.11,
  deviationTime: 7322.41,
  efficiencyScore: 4627.24,
  fuelEfficiency: 26574.17,
  riskScore: 30313.02,
  expectedVsActualScore: 14722.73,
};

export const sampleWithNewData: NewTripAnalysis = {
  id: null,
};

Object.freeze(sampleWithNewData);
Object.freeze(sampleWithRequiredData);
Object.freeze(sampleWithPartialData);
Object.freeze(sampleWithFullData);
