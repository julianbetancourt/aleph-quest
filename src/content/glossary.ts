import type { GlossaryEntry } from './schema';

export const GLOSSARY: readonly GlossaryEntry[] = [
  // === Chapter 1 — finance terms ===
  {
    id: 'burn_rate',
    term: 'Burn rate',
    definition:
      'The rate at which a company spends cash each month — typically "net burn," after any revenue offsets.',
    soWhat: 'The single most-watched number at an early-stage startup.',
    category: 'finance',
  },
  {
    id: 'runway',
    term: 'Runway',
    definition:
      'Cash on hand divided by net monthly burn — how many months until the company runs out of money.',
    soWhat: 'Under 6 = crisis; 18+ = comfortable. Every decision is implicitly about runway.',
    category: 'finance',
  },
  {
    id: 'cash_flow',
    term: 'Cash flow',
    definition:
      'Actual cash moving in and out of the business, different from profit (which counts accruals).',
    soWhat: 'Profitable companies can still go bankrupt. Cash flow is reality.',
    category: 'finance',
  },
  {
    id: 'erp',
    term: 'ERP',
    definition:
      'Enterprise Resource Planning — the system of record for financial transactions. QuickBooks, NetSuite, Sage Intacct are examples.',
    soWhat: "Aleph doesn't replace your ERP — it connects to it.",
    category: 'finance',
  },
  {
    id: 'gl',
    term: 'General Ledger (GL)',
    definition: 'The master list of every financial transaction inside the ERP, organised by account.',
    soWhat: 'Where all the real data lives. Everything else is a view into it.',
    category: 'finance',
  },
  {
    id: 'chart_of_accounts',
    term: 'Chart of accounts',
    definition: 'The taxonomy that organises the GL — the folder structure of your financial data.',
    soWhat: "Every company's is slightly different. Changing it is painful.",
    category: 'finance',
  },
  {
    id: 'source_systems',
    term: 'Source systems',
    definition:
      'Any tool producing financial data — ERP, payroll (Gusto), billing (Stripe), CRM (Salesforce), HRIS.',
    soWhat: 'Most FP&A work is "make these sing together."',
    category: 'finance',
  },
  {
    id: 'fp_and_a',
    term: 'FP&A',
    definition:
      'Financial Planning & Analysis — the function that explains why numbers happened and forecasts what is next.',
    soWhat: 'Different from accounting, which records history. FP&A tells the story forward.',
    category: 'finance',
  },
  // === Chapter 2 — finance terms ===
  {
    id: 'month_end_close',
    term: 'Month-end close',
    definition:
      'The monthly ritual of finalising transactions, reconciling accounts, and producing financial statements for the prior month.',
    soWhat: 'The default pain point of finance.',
    category: 'finance',
  },
  {
    id: 'actuals',
    term: 'Actuals',
    definition:
      'What actually happened in a period. Contrast with budget (what you planned) and forecast (what you now expect).',
    soWhat: 'The ground truth every other finance number is compared against.',
    category: 'finance',
  },
  {
    id: 'reconciliation',
    term: 'Reconciliation',
    definition:
      'Proving two sources of the same number agree — bank statement and GL cash account, for example.',
    soWhat: "If they don't match, someone has to find the delta. Usually at 10 p.m.",
    category: 'finance',
  },
  {
    id: 'variance_analysis',
    term: 'Variance analysis',
    definition: 'Explaining the gap between expected and actual outcomes.',
    soWhat: 'The answer is usually a story, not a number. This is where finance adds value.',
    category: 'finance',
  },
  {
    id: 'variance_commentary',
    term: 'Variance commentary',
    definition: 'The written explanation accompanying a variance.',
    soWhat: 'Finance spends hours writing this every month. Aleph AI Scan drafts it.',
    category: 'finance',
  },
  {
    id: 'accruals',
    term: 'Accruals',
    definition:
      'Recording revenue or expenses when earned or incurred, not when cash actually moves.',
    soWhat: 'Makes monthly reporting smooth; adds a layer of complexity the tool must handle.',
    category: 'finance',
  },
  {
    id: 'ar_ap',
    term: 'AR & AP',
    definition:
      'Accounts Receivable (money customers owe you) and Accounts Payable (money you owe vendors).',
    soWhat: 'Both live in the ERP and feed directly into cash-flow forecasting.',
    category: 'finance',
  },
  {
    id: 'fiscal_period',
    term: 'Fiscal period',
    definition: 'A reporting window — month, quarter, or year — over which financials are consolidated.',
    soWhat: 'The heartbeat of finance. The monthly cycle drives most of the work.',
    category: 'finance',
  },
  // === Aleph product concepts ===
  {
    id: 'connectors',
    term: 'Connectors',
    definition:
      "Aleph's pre-built, no-code integrations — 150+ of them — that pull data from source systems into one centralised data layer.",
    soWhat: "Meet finance where their data lives. You don't migrate to Aleph; Aleph comes to your data.",
    category: 'aleph',
  },
  {
    id: 'spreadsheet_addin',
    term: 'Spreadsheet Add-In',
    definition:
      "Aleph's Excel and Google Sheets plugin — a sidebar that lets you query centralised data with live formulas.",
    soWhat: "Aleph's stance: keep your spreadsheets. Finance does not have to learn a new tool.",
    category: 'aleph',
  },
  {
    id: 'bidirectional_sync',
    term: 'Bi-directional sync',
    definition:
      'Data flows both ways: the spreadsheet reads from Aleph and writes back. Most competitors only do one direction.',
    soWhat: 'The differentiator. It is why "keep your spreadsheets" is a real claim, not marketing.',
    category: 'aleph',
  },
];
