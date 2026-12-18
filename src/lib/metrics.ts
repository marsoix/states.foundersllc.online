import { feeNumber, states } from './states';
import type { AnnualReportFrequency, StateRecord } from '../types/state';

export interface CostEstimate {
  filing: number;
  reportFee: number;
  reportFrequency: AnnualReportFrequency;
  reportsIn3Years: number;
  reportsIn5Years: number;
  annualMaintenance: number;
  threeYear: number;
  fiveYear: number;
}

export interface BaselineMetrics {
  filing: number;
  annualMaintenance: number;
  threeYear: number;
  fiveYear: number;
}

export type BaselinePosition = 'below' | 'average' | 'above';

export interface BaselineComparison {
  value: number;
  average: number;
  difference: number;
  position: BaselinePosition;
  label: string;
}

const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatUSD(value: number): string {
  return usd.format(Math.round(value));
}

export function reportCount(frequency: AnnualReportFrequency, years: number): number {
  if (frequency === 'Annual') return years;
  if (frequency === 'Biennial') return Math.floor(years / 2);
  return 0;
}

export function getCostEstimate(state: StateRecord): CostEstimate {
  const filing = feeNumber(state.filingFee);
  const reportFee = feeNumber(state.annualReportFee);
  const reportsIn3Years = reportCount(state.annualReportFrequency, 3);
  const reportsIn5Years = reportCount(state.annualReportFrequency, 5);
  const annualMaintenance =
    state.annualReportFrequency === 'Annual'
      ? reportFee
      : state.annualReportFrequency === 'Biennial'
        ? reportFee / 2
        : 0;

  return {
    filing,
    reportFee,
    reportFrequency: state.annualReportFrequency,
    reportsIn3Years,
    reportsIn5Years,
    annualMaintenance,
    threeYear: filing + reportFee * reportsIn3Years,
    fiveYear: filing + reportFee * reportsIn5Years,
  };
}

const estimates = states.map((state) => getCostEstimate(state));

export const baseline: BaselineMetrics = {
  filing: estimates.reduce((total, cost) => total + cost.filing, 0) / estimates.length,
  annualMaintenance: estimates.reduce((total, cost) => total + cost.annualMaintenance, 0) / estimates.length,
  threeYear: estimates.reduce((total, cost) => total + cost.threeYear, 0) / estimates.length,
  fiveYear: estimates.reduce((total, cost) => total + cost.fiveYear, 0) / estimates.length,
};

export function compareToBaseline(value: number, average: number): BaselineComparison {
  const difference = value - average;
  const position: BaselinePosition = Math.abs(difference) < 1 ? 'average' : difference < 0 ? 'below' : 'above';

  return {
    value,
    average,
    difference,
    position,
    label: position === 'average' ? 'At average' : position === 'below' ? 'Below average' : 'Above average',
  };
}

export function comparisonDetail(comparison: BaselineComparison): string {
  if (comparison.position === 'average') return 'At the 50-state average';
  return `${formatUSD(Math.abs(comparison.difference))} ${comparison.position} the 50-state average`;
}
