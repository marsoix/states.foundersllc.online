import statesData from '../data/states.json';
import type { PrivacyLevel, StateRecord } from '../types/state';

export const states = statesData as StateRecord[];

export const privacyLevels: PrivacyLevel[] = ['Anonymous', 'High', 'Moderate', 'Standard'];

export const privacyDescriptions: Record<PrivacyLevel, string> = {
  Anonymous: 'Member names are not required in the public formation record.',
  High: 'Limited member disclosure in public filings.',
  Moderate: 'Some ownership details may be public.',
  Standard: 'Higher public disclosure and compliance requirements.',
};

export const privacyRank: Record<PrivacyLevel, number> = {
  Anonymous: 1,
  High: 2,
  Moderate: 3,
  Standard: 4,
};

export function stateArticle(state: StateRecord): 'a' | 'an' {
  return /^[AEIOU]/.test(state.name) && state.name !== 'Utah' ? 'an' : 'a';
}

export function feeNumber(value: string): number {
  const parsed = Number.parseFloat(value.replace(/[^0-9.]/g, ''));
  return Number.isFinite(parsed) ? parsed : 0;
}

export function annualReportLabel(state: StateRecord): string {
  if (state.annualReportFrequency === 'None') return 'No report required';
  if (state.annualReportFee === '$0') return `No fee · ${state.annualReportFrequency}`;
  return `${state.annualReportFee} · ${state.annualReportFrequency}`;
}

export function getRelatedStates(current: StateRecord, limit = 3): StateRecord[] {
  return states
    .filter((state) => state.slug !== current.slug)
    .map((state) => {
      let score = 0;
      if (state.privacyLevel === current.privacyLevel) score += 4;
      if (state.stateIncomeTax === current.stateIncomeTax) score += 2;
      if (state.annualReportFrequency === current.annualReportFrequency) score += 2;
      if (state.bestFor.split(' ')[0] === current.bestFor.split(' ')[0]) score += 1;
      return { state, score };
    })
    .sort((a, b) => b.score - a.score || a.state.name.localeCompare(b.state.name))
    .slice(0, limit)
    .map(({ state }) => state);
}
