// Lightweight i18n — dictionary-based, reactive to profile language.
import { useUser } from "@/lib/user-store";

export type Lang = "English" | "Hindi" | "Tamil" | "Kannada" | "Telugu" | "Bengali";

type Dict = Record<string, string>;

const en: Dict = {
  "nav.dashboard": "Dashboard",
  "nav.benefits": "Employer Benefits",
  "nav.schemes": "Govt Schemes",
  "nav.policies": "Policies",
  "nav.coach": "AI Coach",
  "nav.claims": "Claim Support",
  "nav.documents": "Documents",
  "nav.chat": "Ask GigGuard AI",
  "nav.whatsapp": "WhatsApp",
  "nav.wallet": "Wallet",
  "nav.profile": "Profile",
  "nav.analyzer": "AI Analyzer",
  "common.askAi": "Ask AI",
  "common.signOut": "Sign out",
  "common.takeAction": "Take action",
  "common.claim": "Claim now",
  "common.save": "Save",
  "common.next": "Next",
  "common.back": "Back",
  "common.submit": "Analyze my situation",
  "common.loading": "Analyzing your protection…",
  "common.welcomeBack": "Welcome back",
  "wallet.title": "Protection Wallet",
  "wallet.subtitle": "Save a little every day so the monthly premium never hurts.",
  "wallet.daily": "Daily set-aside",
  "wallet.balance": "Current balance",
  "wallet.nextPayment": "Next premium payment",
  "wallet.pay": "Pay premium now",
  "analyzer.title": "AI Situation Analyzer",
  "analyzer.subtitle": "Answer a few questions so we can recommend the right protection.",
};

const hi: Dict = {
  "nav.dashboard": "डैशबोर्ड",
  "nav.benefits": "नियोक्ता लाभ",
  "nav.schemes": "सरकारी योजनाएँ",
  "nav.policies": "पॉलिसियाँ",
  "nav.coach": "एआई कोच",
  "nav.claims": "क्लेम सहायता",
  "nav.documents": "दस्तावेज़",
  "nav.chat": "GigGuard AI से पूछें",
  "nav.whatsapp": "व्हाट्सएप",
  "nav.wallet": "वॉलेट",
  "nav.profile": "प्रोफ़ाइल",
  "nav.analyzer": "एआई विश्लेषक",
  "common.askAi": "एआई से पूछें",
  "common.signOut": "साइन आउट",
  "common.takeAction": "कदम उठाएँ",
  "common.claim": "अभी क्लेम करें",
  "common.save": "सहेजें",
  "common.next": "आगे",
  "common.back": "पीछे",
  "common.submit": "मेरी स्थिति का विश्लेषण करें",
  "common.loading": "आपकी सुरक्षा का विश्लेषण हो रहा है…",
  "common.welcomeBack": "वापस स्वागत है",
  "wallet.title": "सुरक्षा वॉलेट",
  "wallet.subtitle": "हर दिन थोड़ा बचाएँ ताकि मासिक प्रीमियम भारी न लगे।",
  "wallet.daily": "दैनिक बचत",
  "wallet.balance": "वर्तमान शेष",
  "wallet.nextPayment": "अगला प्रीमियम भुगतान",
  "wallet.pay": "अभी प्रीमियम भुगतान करें",
  "analyzer.title": "एआई स्थिति विश्लेषक",
  "analyzer.subtitle": "कुछ सवालों के जवाब दें ताकि हम सही सुरक्षा सुझा सकें।",
};

const ta: Dict = {
  "nav.dashboard": "டாஷ்போர்டு",
  "nav.benefits": "நிறுவன பலன்கள்",
  "nav.schemes": "அரசு திட்டங்கள்",
  "nav.policies": "பாலிசிகள்",
  "nav.coach": "AI பயிற்சியாளர்",
  "nav.claims": "கிளைம் உதவி",
  "nav.documents": "ஆவணங்கள்",
  "nav.chat": "GigGuard AI-ஐ கேளுங்கள்",
  "nav.whatsapp": "வாட்ஸ்அப்",
  "nav.wallet": "வாலட்",
  "nav.profile": "சுயவிவரம்",
  "nav.analyzer": "AI ஆய்வாளர்",
  "common.askAi": "AI-ஐ கேள்",
  "common.signOut": "வெளியேறு",
  "common.takeAction": "நடவடிக்கை எடுக்க",
  "common.claim": "இப்போது கிளைம் செய்",
  "common.save": "சேமி",
  "common.next": "அடுத்து",
  "common.back": "பின்",
  "common.submit": "என் நிலையை ஆய்வு செய்",
  "common.loading": "உங்கள் பாதுகாப்பை ஆய்வு செய்கிறோம்…",
  "common.welcomeBack": "மீண்டும் வரவேற்கிறோம்",
  "wallet.title": "பாதுகாப்பு வாலட்",
  "wallet.subtitle": "மாதாந்திரக் கட்டணம் கடினமாக இல்லாதபடி தினமும் கொஞ்சம் சேமியுங்கள்.",
  "wallet.daily": "தினசரி சேமிப்பு",
  "wallet.balance": "தற்போதைய இருப்பு",
  "wallet.nextPayment": "அடுத்த கட்டணம்",
  "wallet.pay": "இப்போது கட்டணம் செலுத்து",
  "analyzer.title": "AI நிலை ஆய்வாளர்",
  "analyzer.subtitle": "சரியான பாதுகாப்பை பரிந்துரைக்க சில கேள்விகளுக்கு பதிலளியுங்கள்.",
};

const dicts: Record<Lang, Dict> = {
  English: en,
  Hindi: hi,
  Tamil: ta,
  Kannada: en,
  Telugu: en,
  Bengali: en,
};

export function useT() {
  const user = useUser();
  const lang: Lang = (user?.language as Lang) ?? "English";
  const d = dicts[lang] ?? en;
  return (key: string) => d[key] ?? en[key] ?? key;
}

export const LANGUAGES: Lang[] = ["English", "Hindi", "Tamil", "Kannada", "Telugu", "Bengali"];
