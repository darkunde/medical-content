// The 5 content types MedVoice generates from a single doctor voice note.
// Each one maps to a distinct distribution channel for an Indian hospital:
// podcast, blog/website, social, the hospital WhatsApp patient groups, and
// short-form video (which plugs into the existing 470+ video network).
//
// `id`     — stable key used in code and storage
// `label`  — shown in the dashboard
// `icon`   — emoji used as a lightweight visual marker (no icon lib needed)
// `blurb`  — one-line description shown under the title
// `prompt` — the instruction sent to GPT-4o. The transcript is appended at call time.

export const CONTENT_TYPES = [
  {
    id: "podcast_script",
    label: "Podcast Episode Script",
    icon: "🎙️",
    blurb: "A structured ~10-minute episode in the doctor's voice.",
    prompt:
      "You are a medical content writer for Indian doctors. Based on this transcript from a physician, write a structured 10-minute podcast episode script. Include a warm introduction, 3 clearly labelled main sections, a 'Patient Takeaways' list, and a closing with a gentle call to consult their doctor. Keep it in the doctor's natural, reassuring voice. Use simple language an Indian patient can follow. Do not invent medical facts that are not supported by the transcript.",
  },
  {
    id: "patient_article",
    label: "Patient Education Article",
    icon: "📄",
    blurb: "A plain-language website/blog article for patients.",
    prompt:
      "You are a medical content writer for Indian doctors. Based on this transcript, write a clear, patient-friendly education article (600-800 words) suitable for a hospital website or blog. Use a friendly headline, short paragraphs, descriptive subheadings, and a 'When to see a doctor' section. Avoid jargon; explain any necessary medical term in brackets. Keep it factually grounded in the transcript and culturally appropriate for Indian patients.",
  },
  {
    id: "social_posts",
    label: "Social Media Posts",
    icon: "📱",
    blurb: "3 ready-to-post captions for Instagram / Facebook / LinkedIn.",
    prompt:
      "You are a social media writer for an Indian doctor. Based on this transcript, write 3 distinct, ready-to-publish social media posts (one each for Instagram, Facebook, and LinkedIn). Each post must have a strong first-line hook, 2-4 short lines of value, a clear takeaway, and 4-6 relevant hashtags. Keep the doctor's credible, caring tone. Label each post with its platform.",
  },
  {
    id: "whatsapp_broadcast",
    label: "WhatsApp Broadcast",
    icon: "💬",
    blurb: "A short message for the hospital's patient WhatsApp groups.",
    prompt:
      "You are writing for an Indian hospital's patient WhatsApp broadcast group. Based on this transcript, write ONE short, warm WhatsApp message (under 120 words) that a patient would actually read on their phone. Use 1-2 friendly emojis, very short sentences, and a single clear action for the patient. End with the clinic/doctor sign-off placeholder '— Dr. [Name], [Hospital]'. No hashtags.",
  },
  {
    id: "reel_script",
    label: "Short Video / Reel Script",
    icon: "🎬",
    blurb: "A 60-second vertical-video script with hook, body, and CTA.",
    prompt:
      "You are a short-form video scriptwriter for an Indian doctor. Based on this transcript, write a 60-second vertical video (Reel/Short) script. Format it as: [HOOK 0-3s], [BODY] broken into 3-4 short on-camera talking points with rough timestamps, and [CTA]. Keep sentences punchy and speakable. Add a one-line on-screen-text suggestion for each segment in parentheses.",
  },
];

export function getContentType(id) {
  return CONTENT_TYPES.find((c) => c.id === id);
}
