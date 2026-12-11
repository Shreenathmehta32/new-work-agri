import { GovernmentScheme } from './types';

/**
 * Government scheme records — VERIFIED national programmes only.
 * Reviewed 12 December 2026. The 5 programmes below apply in every
 * recognised state / union territory. No amounts, dates or eligibility
 * promises are stated: selecting a region does NOT make a farmer
 * eligible. Rules, windows and local implementation can change — confirm
 * current details on the official website or at the local agriculture
 * office before applying.
 */

export const REGIONS: string[] = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim',
  'Tamil Nadu', 'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand',
  'West Bengal', 'Andaman and Nicobar Islands', 'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Jammu and Kashmir',
  'Ladakh', 'Lakshadweep', 'Puducherry',
];

export const VERIFIED_SCHEMES: GovernmentScheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN',
    description:
      'Income support for eligible landholding farmer families. Land records, family details and exclusions must be checked.',
    eligibility: { crops: ['All'], states: REGIONS },
    link: 'https://pmkisan.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2080200',
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    description:
      'Bank credit for farming and eligible allied activities. It is repayable credit, not an automatic cash grant.',
    eligibility: { crops: ['All'], states: REGIONS },
    link: 'https://fasalrin.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=157771&ModuleId=3',
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card',
    description:
      'Soil testing and nutrient advice. Visit your local agriculture office or a soil-testing laboratory.',
    eligibility: { crops: ['All'], states: REGIONS },
    link: 'https://soilhealth.dac.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=153741&ModuleId=3',
  },
  {
    id: 'pm-kisan-maandhan',
    name: 'PM Kisan Maandhan Yojana',
    description:
      'A contributory pension programme for eligible small and marginal farmers. Age, landholding, exclusions and contributions apply.',
    eligibility: { crops: ['All'], states: REGIONS },
    link: 'https://maandhan.in/',
    sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2309204',
  },
  {
    id: 'aif',
    name: 'Agriculture Infrastructure Fund (AIF)',
    description:
      'Loan support for eligible post-harvest infrastructure and community farming projects. A qualifying project and lender approval are required.',
    eligibility: { crops: ['All'], states: REGIONS },
    link: 'https://agriinfra.dac.gov.in/',
    sourceUrl: 'https://agriinfra.dac.gov.in/',
  },
];

/** The 5 national programmes, for any recognised state / UT; [] otherwise. */
export function schemesForRegion(region: string): GovernmentScheme[] {
  return REGIONS.includes(region.trim()) ? VERIFIED_SCHEMES : [];
}
