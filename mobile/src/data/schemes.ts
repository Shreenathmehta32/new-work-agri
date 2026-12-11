/**
 * Government schemes for Krishi Mitra — VERIFIED national programmes only.
 * Source data reviewed 12 December 2026. These 5 programmes apply in
 * every recognised state / union territory below. No amounts, dates or
 * eligibility promises are stated here: selecting a region does NOT make
 * a farmer eligible. Rules, windows and local implementation can change —
 * farmers must confirm current details on the official website or at
 * their local agriculture office before applying.
 */

export type Scheme = {
  id: string;
  name: string;
  description: string;
  descriptionHi: string;
  caveat: string;
  caveatHi: string;
  officialUrl: string;
  sourceUrl: string;
};

export const REGIONS: string[] = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
  'Andaman and Nicobar Islands',
  'Chandigarh',
  'Dadra and Nagar Haveli and Daman and Diu',
  'Delhi',
  'Jammu and Kashmir',
  'Ladakh',
  'Lakshadweep',
  'Puducherry',
];

export const NATIONAL_SCHEMES: Scheme[] = [
  {
    id: 'pm-kisan',
    name: 'PM-KISAN',
    description:
      'Income support for eligible landholding farmer families. Land records, family details and exclusions must be checked.',
    descriptionHi:
      'पात्र भूमिधारक किसान परिवारों के लिए आय सहायता। भूमि रिकॉर्ड, परिवार का विवरण और अपात्रता की शर्तें जाँचनी होंगी।',
    caveat:
      'Eligibility depends on land records, family details and exclusions — selecting a state does not make you eligible.',
    caveatHi:
      'पात्रता भूमि रिकॉर्ड, परिवार के विवरण और अपात्रता की शर्तों पर निर्भर करती है — राज्य चुनने से आप पात्र नहीं हो जाते।',
    officialUrl: 'https://pmkisan.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2080200',
  },
  {
    id: 'kcc',
    name: 'Kisan Credit Card (KCC)',
    description:
      'Bank credit for farming and eligible allied activities. It is repayable credit, not an automatic cash grant.',
    descriptionHi:
      'खेती और पात्र सहायक गतिविधियों के लिए बैंक ऋण। यह चुकाना पड़ने वाला ऋण है, अपने आप मिलने वाला नकद अनुदान नहीं।',
    caveat: 'A loan, not a grant — repayment terms apply.',
    caveatHi: 'यह अनुदान नहीं, ऋण है — चुकाने की शर्तें लागू होती हैं।',
    officialUrl: 'https://fasalrin.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=157771&ModuleId=3',
  },
  {
    id: 'soil-health-card',
    name: 'Soil Health Card',
    description:
      'Soil testing and nutrient advice. Visit your local agriculture office or a soil-testing laboratory.',
    descriptionHi:
      'मिट्टी की जाँच और पोषक तत्वों की सलाह। अपने स्थानीय कृषि कार्यालय या मिट्टी परीक्षण प्रयोगशाला जाएँ।',
    caveat: 'Testing is done at an agriculture office or a soil-testing laboratory.',
    caveatHi: 'जाँच कृषि कार्यालय या मिट्टी परीक्षण प्रयोगशाला में होती है।',
    officialUrl: 'https://soilhealth.dac.gov.in/',
    sourceUrl: 'https://www.pib.gov.in/PressNoteDetails.aspx?NoteId=153741&ModuleId=3',
  },
  {
    id: 'pm-kisan-maandhan',
    name: 'PM Kisan Maandhan Yojana',
    description:
      'A contributory pension programme for eligible small and marginal farmers. Age, landholding, exclusions and contributions apply.',
    descriptionHi:
      'पात्र छोटे और सीमांत किसानों के लिए अंशदायी पेंशन योजना। आयु, भूमि, अपात्रता और अंशदान की शर्तें लागू होती हैं।',
    caveat: 'Age, landholding, exclusion and contribution rules apply.',
    caveatHi: 'आयु, भूमि, अपात्रता और अंशदान की शर्तें लागू होती हैं।',
    officialUrl: 'https://maandhan.in/',
    sourceUrl: 'https://www.pib.gov.in/PressReleasePage.aspx?PRID=2309204',
  },
  {
    id: 'aif',
    name: 'Agriculture Infrastructure Fund (AIF)',
    description:
      'Loan support for eligible post-harvest infrastructure and community farming projects. A qualifying project and lender approval are required.',
    descriptionHi:
      'पात्र कटाई के बाद की आधारभूत संरचना और सामुदायिक खेती परियोजनाओं के लिए ऋण सहायता। योग्य परियोजना और ऋणदाता की मंजूरी ज़रूरी है।',
    caveat: 'A qualifying project and lender approval are required.',
    caveatHi: 'योग्य परियोजना और ऋणदाता की मंजूरी ज़रूरी है।',
    officialUrl: 'https://agriinfra.dac.gov.in/',
    sourceUrl: 'https://agriinfra.dac.gov.in/',
  },
];

/** The 5 national programmes, for any recognised state / UT; [] otherwise. */
export function schemesForRegion(region: string): Scheme[] {
  return REGIONS.includes(region.trim()) ? NATIONAL_SCHEMES : [];
}
