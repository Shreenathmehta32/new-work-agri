/**
 * Static reference lists copied from the web app (src/lib/data.ts).
 * These are NOT live data. Three web FAQ answers were stale and are
 * corrected here: mandi prices are real AGMARKNET data (not mock), the
 * language switch is the हिंदी/EN button in the header, and crop photos
 * are compressed by the app automatically.
 */
export const SCHEMES = [
  {
    id: '1', name: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
    description: 'An income support scheme for all landholding farmer families.',
    crops: 'All', states: 'All India', link: 'https://pmkisan.gov.in/',
  },
  {
    id: '2', name: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
    description: 'A crop insurance scheme to provide financial support to farmers suffering crop loss/damage.',
    crops: 'All', states: 'All India', link: 'https://pmfby.gov.in/',
  },
  {
    id: '3', name: 'National Mission for Sustainable Agriculture (NMSA)',
    description: 'Aims to make agriculture more productive, sustainable, and climate-resilient.',
    crops: 'All', states: 'All India', link: 'https://nmsa.dac.gov.in/',
  },
  {
    id: '4', name: 'Kerala Paddy Procurement Scheme',
    description: 'A state-specific scheme for procuring paddy at a minimum support price.',
    crops: 'Paddy', states: 'Kerala', link: 'http://www.supplycokerala.com/paddy-procurement',
  },
];

export const FAQS: { category: string; question: string; answer: string }[] = [
  { category: 'General', question: 'What is Krishi Mitra?', answer: 'Krishi Mitra is an AI-powered smart farming assistant designed to help Indian farmers with instant advice, market data, and weather updates.' },
  { category: 'General', question: 'How do I change the language?', answer: 'Tap the हिंदी / EN button at the top of the app. Your choice is remembered on this phone.' },
  { category: 'Scan Crop', question: 'How do I use Scan Crop?', answer: 'Open Scan Crop, tap “Take photo”, and photograph the affected leaf right inside the app — keep the leaf in the box, in good light. The app shrinks the photo automatically and the AI suggests possible problems with organic and chemical solutions.' },
  { category: 'Crop Doctor', question: 'What can I ask the Crop Doctor?', answer: 'Any farming problem — crop diseases, pest control, nutrient deficiencies, or irrigation issues. Write it in simple words, in Hindi or English.' },
  { category: 'Market Prices', question: 'Where does the mandi price data come from?', answer: 'Real government data: AGMARKNET via data.gov.in. Prices are ₹ per quintal and are updated once a day, so the app always shows the actual data date.' },
  { category: 'Market Prices', question: 'What is the modal price?', answer: 'The modal price is the rate at which most of the crop actually traded in that mandi that day — more useful than the minimum or maximum alone.' },
  { category: 'Weather', question: 'How do I get weather for my village?', answer: 'Allow location permission and the app uses your phone GPS. If permission is off, it shows a clearly labelled default city instead.' },
  { category: 'Soil Health', question: 'How can I test my soil?', answer: 'You can get your soil tested at a local agricultural university or a government soil testing lab. They will provide a soil health card with nutrient information.' },
  { category: 'Soil Health', question: 'What is a Soil Health Card?', answer: 'A Soil Health Card provides information on the nutrient status of your soil, along with recommendations for fertilizer application to improve its health and fertility.' },
  { category: 'Irrigation', question: 'What is drip irrigation?', answer: 'Drip irrigation is a water-efficient method where water is dripped slowly to the roots of plants, either from above the soil surface or buried below the surface.' },
  { category: 'Irrigation', question: 'When is the best time to water my plants?', answer: 'Early in the morning, when temperatures are cooler. This minimizes water loss through evaporation.' },
  { category: 'Pest Management', question: 'What are some natural pesticides?', answer: 'Neem oil, garlic spray, and solutions made from chili peppers are common natural pesticides that can help control pests without harming the environment.' },
  { category: 'Pest Management', question: 'What is Integrated Pest Management (IPM)?', answer: 'IPM is an environmentally sensitive approach to pest management that combines various methods, including biological control, habitat manipulation, and the use of resistant varieties.' },
  { category: 'Fertilizers', question: 'What is the difference between N, P, and K?', answer: 'N (Nitrogen) promotes leaf growth, P (Phosphorus) is vital for root, flower, and fruit development, and K (Potassium) contributes to the overall health and hardiness of the plant.' },
  { category: 'Govt. Schemes', question: 'How do I apply for PM-KISAN?', answer: 'You can apply for the PM-KISAN scheme through its official portal or by visiting your nearest Common Service Centre (CSC).' },
  { category: 'Govt. Schemes', question: 'Is the Kisan Credit Card a cash grant?', answer: 'No. The Kisan Credit Card is repayable bank credit for farming and eligible allied activities — not an automatic cash grant. Check the official Kisan Rin Portal for current terms.' },
  { category: 'Crop Rotation', question: 'Why is crop rotation important?', answer: 'Crop rotation helps to improve soil fertility, control pests and diseases, and reduce soil erosion by not planting the same crop in the same place year after year.' },
  { category: 'Seed Treatment', question: 'Why should I treat seeds before sowing?', answer: 'Seed treatment helps to protect the seeds and seedlings from seed- and soil-borne diseases and pests, leading to better germination and a healthier crop.' },
  { category: 'Water Management', question: 'What is rainwater harvesting?', answer: 'Rainwater harvesting is the collection and storage of rain, rather than allowing it to run off. This stored water can be used for irrigation during dry periods.' },
  { category: 'Climate Change', question: 'What is a climate-resilient crop?', answer: 'A climate-resilient crop is a variety that can better withstand environmental stresses like drought, heat, or salinity. Examples include certain varieties of millets and sorghum.' },
];
