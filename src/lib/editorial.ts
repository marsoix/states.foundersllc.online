import { annualReportLabel, privacyRank, stateArticle } from './states';
import { baseline, compareToBaseline, comparisonDetail, formatUSD, getCostEstimate } from './metrics';
import type { StateRecord } from '../types/state';

export interface NoteItem {
  title: string;
  body: string;
}

const complianceNuances: Record<string, string> = {
  alabama:
    'Alabama pairs the annual report with a business privilege tax. The minimum charge can be higher than the report line alone suggests, so budget for both.',
  california:
    'California is the big exception to a simple fee comparison. The $800 annual franchise tax applies in addition to the $20 Statement of Information, and it can apply even in a loss year.',
  delaware:
    'Delaware charges a $300 annual LLC tax by June 1, separate from registered agent service. Missing it can lead to revocation, so treat it as a hard calendar item.',
  florida:
    'Florida annual reports are due May 1 and cost $138.75. Late filing can add a substantial penalty, so file early even if the LLC had no activity.',
  massachusetts:
    'Massachusetts pairs a $500 filing fee with a $500 annual report. For a small LLC, the recurring cost can matter more than the formation fee.',
  nevada:
    'Nevada charges an annual list fee and a state business license on top of the articles fee. The first-year total is much higher than the $75 headline number.',
  'new-mexico':
    'New Mexico has no annual report, but that does not eliminate federal filings, local licenses, or the need to keep a registered agent current.',
  'new-york':
    'New York adds a newspaper publication requirement in many counties. The cost can run from hundreds to thousands of dollars, and the notice must be published within a set window after formation.',
  tennessee:
    'Tennessee has no personal income tax, but LLCs can owe franchise and excise taxes. The $300 annual report minimum is not the only possible recurring cost.',
  texas:
    'Texas has no annual report fee, but the franchise tax and public information report still require attention. The $300 filing fee is also one of the highest in the directory.',
  washington:
    'Washington has no personal income tax, but the business and occupation tax applies to gross receipts. That makes bookkeeping and tax registration more important than the annual report alone.',
  wyoming:
    'Wyoming has no personal or corporate income tax, but sales and use tax, federal taxes, and local licenses can still apply. No income tax does not mean no tax.',
};

const defaultTaxNuance = (state: StateRecord): string =>
  state.stateIncomeTax === '0%'
    ? `${state.name} has no state personal income tax, but that does not make the LLC tax-free. Franchise, gross receipts, sales, payroll, and local taxes can still apply.`
    : `${state.name} taxes LLC income at the state level, and pass-through treatment depends on your elections and ownership. Even a profitable LLC with no employees can owe state and local taxes.`;

const lowercaseFirst = (value: string): string => value.charAt(0).toLowerCase() + value.slice(1);

export function getSkipIf(state: StateRecord): string {
  return `the following are dealbreakers: ${lowercaseFirst(state.cons[0])}; ${lowercaseFirst(state.cons[1])}.`;
}

export function getNonResidentNotes(state: StateRecord): NoteItem[] {
  const article = stateArticle(state);
  return [
    {
      title: 'Domestic vs. foreign qualification',
      body: `You do not need to live in ${state.name} to own ${article} ${state.name} LLC, but where you operate matters. If your team, office, or customers are in another state, that state may require foreign qualification and its own fees, reports, and registered agent. Form domestically in ${state.name} when the business is genuinely there; otherwise compare the ${state.filingFee} ${state.name} filing cost with your home-state filing and foreign-registration costs.`,
    },
    {
      title: 'EIN, ITIN, and tax IDs',
      body: `Most LLCs need an EIN from the IRS for banking, payroll, and tax filings. An ITIN is an individual taxpayer ID and is not a substitute for an EIN. Non-US founders can often obtain an EIN without an SSN, but the process may require IRS Form SS-4 and extra patience.`,
    },
    {
      title: 'Banking and address friction',
      body: `Banks and fintechs may ask for the formation document, operating agreement, EIN, ownership details, and a verifiable physical address. A registered agent address can work for state filings without satisfying every bank. Budget time for KYC and do not assume that ${article} ${state.name} formation alone unlocks a US bank account.`,
    },
  ];
}

export function getComplianceItems(state: StateRecord): NoteItem[] {
  const article = stateArticle(state);
  const reportArticle = state.annualReportFrequency === 'Annual' ? 'an' : 'a';
  const reportBody =
    state.annualReportFrequency === 'None'
      ? `No annual report is required in ${state.name}, which lowers maintenance. Still calendar other filings such as franchise tax, licenses, and federal returns; no report is not the same as no compliance.`
      : `${state.name} requires ${reportArticle} ${state.annualReportFrequency.toLowerCase()} report (${annualReportLabel(state)}). Late reports can mean late fees, loss of good standing, or administrative dissolution. Put the deadline in the same calendar as your tax returns${state.annualReportFrequency === 'Biennial' ? ', and set a reminder for the off-year because the biennial cycle is easy to miss' : ''}.`;

  return [
    {
      title: 'Registered agent traps',
      body: `A registered agent must have a physical ${state.name} address and be available during business hours. A PO box or mail-forwarding-only address can be rejected. If your agent changes address or resigns, update the state record immediately; missed legal notices can lead to default judgments or administrative dissolution.`,
    },
    {
      title: 'Reports and late penalties',
      body: reportBody,
    },
    {
      title: 'Tax and franchise nuances',
      body: complianceNuances[state.slug] ?? defaultTaxNuance(state),
    },
    {
      title: 'Foreign qualification',
      body: `If you move, hire, or lease space outside ${state.name}, the other state may require a foreign LLC registration with its own fees, annual reports, and registered agent. Do not treat ${article} ${state.name} LLC as a nationwide passport.`,
    },
  ];
}

export function getDecisionGuide(state: StateRecord, alternatives: StateRecord[]): string {
  const cost = getCostEstimate(state);
  const first = alternatives[0];

  if (!first) return '';

  const alternativesWithCost = alternatives.map((alternative) => ({
    state: alternative,
    cost: getCostEstimate(alternative),
  }));
  const cheapest = [...alternativesWithCost].sort((a, b) => a.cost.fiveYear - b.cost.fiveYear)[0];
  const mostPrivate = [...alternativesWithCost].sort(
    (a, b) => privacyRank[a.state.privacyLevel] - privacyRank[b.state.privacyLevel],
  )[0];
  const fiveYearComparison = compareToBaseline(cost.fiveYear, baseline.fiveYear);
  const lines = [
    `Choose ${state.name} for ${state.bestFor.toLowerCase()}. Its ${formatUSD(cost.fiveYear)} five-year state-fee estimate is ${comparisonDetail(fiveYearComparison)}.`,
  ];

  if (cheapest) {
    const difference = Math.abs(cheapest.cost.fiveYear - cost.fiveYear);
    const differenceLabel =
      difference < 1
        ? `the same as ${state.name}`
        : `${formatUSD(difference)} ${cheapest.cost.fiveYear < cost.fiveYear ? 'less' : 'more'} than ${state.name}`;
    lines.push(
      `${cheapest.state.name} has the lowest five-year estimate among these alternatives at ${formatUSD(cheapest.cost.fiveYear)} (${differenceLabel}).`,
    );
  }

  if (mostPrivate && privacyRank[mostPrivate.state.privacyLevel] < privacyRank[state.privacyLevel]) {
    lines.push(`${mostPrivate.state.name} offers stronger filing privacy (${mostPrivate.state.privacyLevel}).`);
  }

  const noReportAlternative = alternativesWithCost.find(
    (alternative) => alternative.state.annualReportFrequency === 'None',
  );
  if (
    state.annualReportFrequency !== 'None' &&
    noReportAlternative &&
    noReportAlternative.state.slug !== cheapest?.state.slug
  ) {
    lines.push(`If you want to avoid recurring reports, ${noReportAlternative.state.name} has none.`);
  }

  const noTaxAlternative = alternativesWithCost.find((alternative) => alternative.state.stateIncomeTax === '0%');
  if (state.stateIncomeTax !== '0%' && noTaxAlternative) {
    lines.push(`If no income tax matters, ${noTaxAlternative.state.name} is the related no-tax option.`);
  }

  if (lines.length < 3) {
    lines.push(
      `${first.name} is the closest overall match for ${first.bestFor.toLowerCase()} at ${formatUSD(getCostEstimate(first).fiveYear)} over five years.`,
    );
  }

  return lines.join(' ');
}
