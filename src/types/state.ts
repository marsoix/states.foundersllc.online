export type PrivacyLevel = 'Anonymous' | 'High' | 'Moderate' | 'Standard';

export type AnnualReportFrequency = 'Annual' | 'Biennial' | 'None';

export interface StateRecord {
  slug: string;
  name: string;
  abbreviation: string;
  filingFee: string;
  annualReportFee: string;
  annualReportFrequency: AnnualReportFrequency;
  privacyLevel: PrivacyLevel;
  registeredAgentRequired: boolean;
  stateIncomeTax: string;
  bestFor: string;
  summary: string;
  pros: string[];
  cons: string[];
  steps: string[];
}
