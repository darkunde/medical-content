// The 6 languages the MVP supports. English is the source/default.
// `native` is shown in the selector so doctors recognise their own language.
export const LANGUAGES = [
  { code: "en", label: "English", native: "English" },
  { code: "hi", label: "Hindi", native: "हिन्दी" },
  { code: "mr", label: "Marathi", native: "मराठी" },
  { code: "ml", label: "Malayalam", native: "മലയാളം" },
  { code: "te", label: "Telugu", native: "తెలుగు" },
  { code: "gu", label: "Gujarati", native: "ગુજરાતી" },
];

export function getLanguage(code) {
  return LANGUAGES.find((l) => l.code === code);
}
