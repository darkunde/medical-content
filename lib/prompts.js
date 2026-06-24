// Shared prompt fragments used by the generate + translate API routes.
import { getLanguage } from "./languages";

// A system message that frames every generation call. Keeps output safe,
// grounded, and in the doctor's voice across all 5 content types.
export const SYSTEM_PROMPT =
  "You are MedVoice, an assistant that turns an Indian physician's spoken notes into polished patient-facing content. " +
  "Stay strictly grounded in the provided transcript — never invent diagnoses, drug names, doses, or statistics that are not present. " +
  "Write in clear, warm, simple language appropriate for Indian patients. " +
  "When a transcript is thin, keep the content shorter rather than fabricating detail. " +
  "Return only the requested content with no preamble like 'Sure, here is...'.";

// Build the user message for one content type from a transcript.
export function buildGenerationMessage(contentPrompt, transcript) {
  return `${contentPrompt}\n\n---\nTRANSCRIPT:\n${transcript}\n---`;
}

// Build the message for translating an already-generated piece of content.
// We translate the finished content (Option A from the brief) rather than the
// raw transcript, so the structure/formatting is preserved.
export function buildTranslationMessage(text, languageCode) {
  const lang = getLanguage(languageCode);
  const name = lang ? lang.label : languageCode;
  return (
    `Translate the following medical content into ${name}. ` +
    `Preserve all formatting, headings, line breaks, timestamps and emojis exactly. ` +
    `Keep widely-understood English medical terms in English where a patient would expect them, but translate everything else naturally. ` +
    `Do not add notes or explanations — return only the translated content.\n\n---\n${text}\n---`
  );
}
