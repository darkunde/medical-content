// Canned sample data so anyone can experience the full flow WITHOUT an OpenAI
// key — perfect for a hospital demo. English + Hindi are pre-generated; the
// other languages are gated behind sign-in (they need the live API).
import { CONTENT_TYPES } from "./contentTypes";

export const DEMO_LANGUAGES = ["en", "hi"];

export const DEMO_TRANSCRIPT =
  "So today I want to talk about high blood pressure, what we call hypertension. " +
  "Many of my patients in their 40s and 50s come in and they have no symptoms at all, " +
  "but their BP is 150 over 95 or even higher. The problem is hypertension is silent — " +
  "it quietly damages your heart, your kidneys and your eyes over the years. " +
  "The three things I tell every patient: first, reduce your salt, especially packaged food, " +
  "pickles and papad. Second, walk for thirty minutes every day, even after dinner is fine. " +
  "Third, if I have started you on medication, please take it daily — do not stop just because " +
  "you feel fine. That is exactly the point: the medicine is keeping you fine. And please check " +
  "your BP at home twice a week and keep a small diary. Come back in one month and we will review.";

// Bodies keyed by content-type id.
const EN = {
  podcast_script: `INTRODUCTION
Namaste, and welcome back. I'm glad you've joined me today, because we're talking about something that affects almost every family in India — high blood pressure, or hypertension.

SECTION 1 — Why it's called the silent problem
Most people with high BP feel completely fine. There's no headache, no warning. But quietly, over years, it strains your heart, kidneys and eyes. That's why we check it even when you feel well.

SECTION 2 — The food connection
Salt is the big one — and not just the salt you add at the table. Packaged snacks, pickles, papad and namkeen are loaded with hidden salt. Cutting these down is one of the most powerful things you can do.

SECTION 3 — Movement and medicine
A thirty-minute walk every day genuinely lowers your numbers — even a walk after dinner counts. And if I've started you on medicine, take it daily. Don't stop because you feel fine; feeling fine is the medicine doing its job.

PATIENT TAKEAWAYS
• High BP usually has no symptoms — check it regularly
• Reduce salt, especially packaged food, pickles and papad
• Walk 30 minutes daily
• Never stop your BP medicine on your own
• Check BP at home twice a week and keep a diary

CLOSING
Small, steady habits protect your heart for decades. If your readings stay high, please see your doctor — don't wait for symptoms. Take care of yourself.`,

  patient_article: `Understanding High Blood Pressure — The Silent Risk You Can Control

High blood pressure (hypertension) is one of the most common health problems in India, yet most people who have it feel perfectly normal. That's exactly what makes it dangerous.

Why it matters
When your blood pressure stays high, it slowly puts extra strain on your heart, kidneys and eyes. Because there are usually no symptoms, the damage can build up for years before you notice anything.

What you can do
• Cut down on salt — especially packaged snacks, pickles, papad and namkeen, which hide a lot of salt.
• Walk for 30 minutes every day. A walk after dinner is perfectly fine.
• If your doctor has prescribed medicine, take it daily and never stop on your own just because you feel well.
• Check your BP at home about twice a week and note it in a small diary.

When to see a doctor
If your home readings stay above 140/90, or you ever feel chest pain, severe headache, breathlessness or vision changes, contact your doctor promptly.

The good news: high blood pressure is very manageable. Small, consistent habits protect your heart for years to come.`,

  social_posts: `INSTAGRAM
High BP usually has zero symptoms — and that's exactly why it's dangerous. 🫀
Three simple habits that genuinely help:
• Less salt (yes, that means pickles & papad too)
• A 30-min daily walk
• Take your medicine daily — don't stop when you feel fine
Check your BP at home twice a week. Your heart will thank you.
#Hypertension #HeartHealth #BloodPressure #HealthyIndia #DoctorAdvice #PreventiveHealth

FACEBOOK
Feeling fine doesn't mean your blood pressure is fine. Hypertension is "silent" — no symptoms, but it quietly affects your heart, kidneys and eyes over the years. The fix is simpler than most people think: cut hidden salt (packaged snacks, pickles, papad), walk 30 minutes a day, and if you're on medication, take it daily. Check your BP at home twice a week and keep a small diary. Share this with someone over 40 who needs the reminder. 💙
#Hypertension #HeartHealth #FamilyHealth #BloodPressureAwareness

LINKEDIN
A quiet public-health reality: most people with high blood pressure have no symptoms at all. As clinicians, our job is to make the invisible visible — through regular screening and a few sustainable habits: lower salt intake, daily movement, and medication adherence. Prevention isn't dramatic. It's consistent. #PublicHealth #Cardiology #PreventiveCare #Hypertension`,

  whatsapp_broadcast: `🩺 *Quick heart-health reminder*

High BP often has *no symptoms* — but it quietly affects your heart, kidneys and eyes.

3 easy things this week:
🧂 Less salt (especially packaged food, pickles, papad)
🚶 30-min walk daily
💊 Take your BP medicine daily — don't stop when you feel fine

👉 Check your BP at home twice this week.

— Dr. [Name], [Hospital]`,

  reel_script: `[HOOK 0-3s]
"You can feel 100% fine and still have dangerously high blood pressure." (on-screen: FEELING FINE ≠ BP FINE)

[BODY]
0:03-0:20 — "High BP has no symptoms, but over years it strains your heart, kidneys and eyes." (on-screen: THE SILENT STRAIN)
0:20-0:38 — "Cut the hidden salt — packaged snacks, pickles, papad. That alone makes a big difference." (on-screen: WATCH THE HIDDEN SALT 🧂)
0:38-0:52 — "Walk 30 minutes a day. Even after dinner counts. And take your medicine daily — feeling fine is the medicine working." (on-screen: WALK + DON'T STOP MEDS)

[CTA 0:52-0:60]
"Check your BP at home twice a week. Save this and send it to a parent." (on-screen: CHECK • SAVE • SHARE)`,
};

// Hindi (Devanagari) versions of the same five pieces.
const HI = {
  podcast_script: `परिचय
नमस्ते, और आज के एपिसोड में आपका स्वागत है। आज हम एक ऐसी समस्या पर बात करेंगे जो भारत के लगभग हर परिवार को छूती है — हाई ब्लड प्रेशर, यानी हाइपरटेंशन।

भाग 1 — इसे 'खामोश' बीमारी क्यों कहते हैं
हाई बीपी वाले ज़्यादातर लोग बिल्कुल ठीक महसूस करते हैं। न सिरदर्द, न कोई चेतावनी। लेकिन यह चुपचाप सालों तक आपके दिल, किडनी और आँखों पर असर डालता है। इसीलिए हम ठीक महसूस होने पर भी बीपी जाँचते हैं।

भाग 2 — खाने से जुड़ाव
सबसे बड़ी चीज़ है नमक — सिर्फ़ ऊपर से डाला नमक नहीं। पैकेट वाले स्नैक्स, अचार, पापड़ और नमकीन में छिपा हुआ नमक बहुत होता है। इन्हें कम करना सबसे असरदार कदमों में से एक है।

भाग 3 — चलना और दवा
रोज़ तीस मिनट की सैर सच में आपके नंबर कम करती है — रात के खाने के बाद की सैर भी गिनती है। और अगर मैंने दवा शुरू की है, तो उसे रोज़ लें। ठीक महसूस होने पर बंद न करें; ठीक महसूस होना ही दवा का असर है।

मरीज़ के लिए मुख्य बातें
• हाई बीपी में आमतौर पर लक्षण नहीं होते — नियमित जाँच कराएँ
• नमक कम करें, खासकर पैकेट वाला खाना, अचार और पापड़
• रोज़ 30 मिनट चलें
• बीपी की दवा अपने आप कभी बंद न करें
• हफ़्ते में दो बार घर पर बीपी जाँचें और डायरी रखें

समापन
छोटी-छोटी नियमित आदतें दशकों तक आपके दिल की रक्षा करती हैं। अगर रीडिंग लगातार ज़्यादा रहे, तो डॉक्टर से मिलें — लक्षणों का इंतज़ार न करें। अपना ख्याल रखें।`,

  patient_article: `हाई ब्लड प्रेशर को समझें — एक खामोश खतरा जिसे आप नियंत्रित कर सकते हैं

हाई ब्लड प्रेशर (हाइपरटेंशन) भारत की सबसे आम स्वास्थ्य समस्याओं में से एक है, फिर भी इससे ग्रस्त ज़्यादातर लोग पूरी तरह सामान्य महसूस करते हैं। यही बात इसे खतरनाक बनाती है।

यह क्यों मायने रखता है
जब आपका ब्लड प्रेशर लगातार ऊँचा रहता है, तो यह धीरे-धीरे आपके दिल, किडनी और आँखों पर अतिरिक्त दबाव डालता है। चूँकि आमतौर पर कोई लक्षण नहीं होते, नुकसान सालों तक बढ़ता रह सकता है।

आप क्या कर सकते हैं
• नमक कम करें — खासकर पैकेट वाले स्नैक्स, अचार, पापड़ और नमकीन, जिनमें छिपा नमक बहुत होता है।
• रोज़ 30 मिनट चलें। रात के खाने के बाद की सैर बिल्कुल ठीक है।
• अगर डॉक्टर ने दवा दी है, तो रोज़ लें और ठीक महसूस होने पर अपने आप कभी बंद न करें।
• हफ़्ते में लगभग दो बार घर पर बीपी जाँचें और एक छोटी डायरी में लिखें।

डॉक्टर से कब मिलें
अगर घर की रीडिंग 140/90 से ऊपर रहे, या कभी सीने में दर्द, तेज़ सिरदर्द, साँस फूलना या नज़र में बदलाव महसूस हो, तो तुरंत डॉक्टर से संपर्क करें।

अच्छी खबर: हाई ब्लड प्रेशर को संभालना बहुत आसान है। छोटी, नियमित आदतें आने वाले सालों तक आपके दिल की रक्षा करती हैं।`,

  social_posts: `इंस्टाग्राम
हाई बीपी में आमतौर पर कोई लक्षण नहीं होते — और यही इसे खतरनाक बनाता है। 🫀
तीन आसान आदतें जो सच में मदद करती हैं:
• कम नमक (हाँ, इसमें अचार और पापड़ भी शामिल हैं)
• रोज़ 30 मिनट की सैर
• दवा रोज़ लें — ठीक महसूस होने पर बंद न करें
हफ़्ते में दो बार घर पर बीपी जाँचें। आपका दिल आपको धन्यवाद देगा।
#हाइपरटेंशन #दिलकीसेहत #ब्लडप्रेशर #स्वस्थभारत #डॉक्टरसलाह

फेसबुक
ठीक महसूस करने का मतलब यह नहीं कि आपका ब्लड प्रेशर ठीक है। हाइपरटेंशन 'खामोश' है — कोई लक्षण नहीं, पर यह सालों तक आपके दिल, किडनी और आँखों पर असर डालता है। उपाय सरल है: छिपा नमक कम करें (पैकेट स्नैक्स, अचार, पापड़), रोज़ 30 मिनट चलें, और दवा पर हैं तो रोज़ लें। हफ़्ते में दो बार बीपी जाँचें। इसे 40 से ऊपर के किसी अपने को भेजें। 💙
#हाइपरटेंशन #दिलकीसेहत #परिवारकीसेहत

लिंक्डइन
एक खामोश सच्चाई: हाई ब्लड प्रेशर वाले ज़्यादातर लोगों में कोई लक्षण नहीं होते। चिकित्सक के रूप में हमारा काम है अदृश्य को दिखाना — नियमित जाँच और कुछ टिकाऊ आदतों से: कम नमक, रोज़ की सैर, और दवा की नियमितता। बचाव नाटकीय नहीं होता। वह निरंतर होता है। #जनस्वास्थ्य #कार्डियोलॉजी #बचाव`,

  whatsapp_broadcast: `🩺 *दिल की सेहत के लिए छोटा रिमाइंडर*

हाई बीपी में अक्सर *कोई लक्षण नहीं* होते — पर यह चुपचाप दिल, किडनी और आँखों पर असर डालता है।

इस हफ़्ते 3 आसान बातें:
🧂 कम नमक (खासकर पैकेट खाना, अचार, पापड़)
🚶 रोज़ 30 मिनट की सैर
💊 बीपी की दवा रोज़ लें — ठीक महसूस होने पर बंद न करें

👉 इस हफ़्ते दो बार घर पर बीपी जाँचें।

— डॉ. [नाम], [अस्पताल]`,

  reel_script: `[हुक 0-3s]
"आप 100% ठीक महसूस कर सकते हैं और फिर भी आपका ब्लड प्रेशर खतरनाक रूप से ऊँचा हो सकता है।" (स्क्रीन पर: ठीक महसूस होना ≠ बीपी ठीक)

[मुख्य भाग]
0:03-0:20 — "हाई बीपी में लक्षण नहीं होते, पर सालों में यह दिल, किडनी और आँखों पर दबाव डालता है।" (स्क्रीन पर: खामोश दबाव)
0:20-0:38 — "छिपा नमक कम करें — पैकेट स्नैक्स, अचार, पापड़। सिर्फ़ इतने से बड़ा फ़र्क पड़ता है।" (स्क्रीन पर: छिपे नमक से बचें 🧂)
0:38-0:52 — "रोज़ 30 मिनट चलें। खाने के बाद भी गिनती है। और दवा रोज़ लें — ठीक महसूस होना दवा का असर है।" (स्क्रीन पर: चलें + दवा न रोकें)

[CTA 0:52-0:60]
"हफ़्ते में दो बार घर पर बीपी जाँचें। इसे सेव करें और माता-पिता को भेजें।" (स्क्रीन पर: जाँचें • सेव • शेयर)`,
};

function build(bodies) {
  return CONTENT_TYPES.map((t) => ({
    id: t.id,
    label: t.label,
    icon: t.icon,
    body: bodies[t.id] || "",
  }));
}

export const DEMO_CONTENTS = {
  en: build(EN),
  hi: build(HI),
};
