"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "te";

const en = {
  brand: "Hasta Rekha",
  tagline: "Your destiny, written in your hands.",
  taglineTe: "మీ చేతిలోనే మీ భవిష్యత్తు",
  nav: {
    about: "About",
    services: "Services",
    how: "How it works",
    testimonials: "Testimonials",
    faq: "FAQ",
    book: "Book now",
    myBookings: "My bookings",
    admin: "Admin",
    signIn: "Sign in",
  },
  hero: {
    title: "Read the lines of your destiny",
    subtitle:
      "A personal phone consultation with a trusted astrologer. Share your birth details, pick a time, and get guidance rooted in your Jathakam.",
    cta: "Book a consultation",
    price: "Only ₹9 for 10 minutes",
    trust: "UPI • Cards • Net banking • Instant confirmation",
    nextAvailable: "Next available",
    imageAlt: "Antique gold engraving of an open right palm with planetary mount emblems",
    planets: {
      guru: "Guru",
      shani: "Shani",
      surya: "Surya",
      budha: "Budha",
      shukra: "Shukra",
      chandra: "Chandra",
    },
  },
  about: {
    title: "About the astrologer",
    body: "Our astrologer offers thoughtful Vedic astrology and palmistry guidance for marriage, career, and major life decisions. Every reading is personal, compassionate, and rooted in classical texts.",
    points: ["Vedic & Palmistry", "Telugu & English", "Phone consultations"],
    imageAlt: "Vedic astrologer portrait",
  },
  services: {
    title: "Services",
    imageAlt: "Astrologer reading a client's palm",
    items: [
      { name: "Jathakam Reading", desc: "Birth-chart based guidance for your biggest questions." },
      { name: "Palmistry", desc: "Life, head, heart and fate lines decoded over the phone." },
      { name: "Match Making", desc: "Compatibility guidance for marriage decisions." },
      { name: "Career & Timing", desc: "Muhurtham and timing advice for important moves." },
    ],
  },
  palmExplorer: {
    title: "Explore the four major palm lines",
    subtitle: "Tap a line on the palm or choose a button below to learn what it reflects.",
    svgAria: "Interactive palm diagram with four major palmistry lines",
    cta: "Book a reading",
    lines: {
      life: {
        name: "Life Line",
        desc: "Curves around the base of the thumb and reflects your daily rhythm, adaptability, and major turning points in life.",
      },
      head: {
        name: "Head Line",
        desc: "Runs across the upper palm and reflects how you think, learn, focus, and approach important decisions.",
      },
      heart: {
        name: "Heart Line",
        desc: "Sits beneath the fingers and reflects emotional warmth, relationship values, and how you connect with others.",
      },
      fate: {
        name: "Fate Line",
        desc: "Rises through the center of the palm and reflects career direction, sense of purpose, and timing of key milestones.",
      },
    },
  },
  how: {
    title: "How it works",
    steps: [
      { title: "Pick a time", desc: "Choose a time in the next 14 days." },
      { title: "Share birth details", desc: "Enter your date, time and place of birth." },
      {
        title: "Pay ₹9 and get a call",
        desc: "Pay securely. The astrologer calls you for 10 minutes.",
      },
    ],
  },
  faq: {
    title: "Frequently asked questions",
    items: [
      { q: "How does the consultation work?", a: "You book a 30-minute slot and pay ₹9 online. At your slot time, the astrologer calls your phone for a 10-minute personal reading." },
      { q: "What payment methods are accepted?", a: "UPI, credit/debit cards and net banking through Razorpay." },
      { q: "What if I miss the call?", a: "Please keep your phone reachable. If the astrologer cannot reach you, contact us and we will reschedule or refund as per our refund policy." },
      { q: "Is my birth data safe?", a: "Yes. Your details are used only to prepare your reading and are never shared. See our Privacy Policy." },
      { q: "Can I cancel my booking?", a: "Cancellations are handled manually. Please contact us at least 2 hours before your slot." },
    ],
  },
  disclaimer:
    "Astrology guidance is for guidance and entertainment purposes and is not a substitute for medical, legal or financial advice.",
  footer: {
    rights: "All rights reserved.",
    links: { terms: "Terms", privacy: "Privacy", refund: "Refund Policy", contact: "Contact" },
  },
  book: {
    title: "Book your consultation",
    stepSlot: "Choose a slot",
    stepDetails: "Your details",
    stepPay: "Confirm",
    available: "Available",
    held: "Held",
    booked: "Booked",
    blocked: "Blocked",
    past: "Past",
    name: "Full name",
    phone: "Phone number",
    dob: "Date of birth",
    tob: "Time of birth",
    tobUnknown: "I don't know",
    pob: "Place of birth",
    question: "Your question (optional)",
    questionPh: "e.g. marriage, career, timing...",
    continue: "Continue",
    payNow: "Confirm booking · ₹9",
    processing: "Confirming booking...",
    holdNote: "Review your details and confirm your booking. Consultation fee (₹9) can be paid via WhatsApp QR.",
  },
  confirmation: {
    title: "Booking confirmed",
    willCall: "The astrologer will call you on",
    at: "at",
    bookingId: "Booking ID",
    note: "Please keep your phone reachable. The consultation lasts about 10 minutes.",
    viewBookings: "My bookings",
    bookAnother: "Book another slot",
    sendWhatsApp: "Send booking details on WhatsApp",
    whatsappHint: "Tap Send in WhatsApp, attach clear photos of your palms, and pay ₹9 via QR.",
    copyId: "Copy",
    copied: "Copied!",
  },
  myBookings: {
    title: "My bookings",
    upcoming: "Upcoming",
    past: "Past",
    empty: "No bookings yet.",
    sendWhatsApp: "Send details on WhatsApp",
    status: {
      pending: "Pending",
      confirmed: "Confirmed",
      completed: "Completed",
      missed: "Missed",
      cancelled: "Cancelled",
      expired: "Expired",
    },
  },
  admin: {
    title: "Admin dashboard",
    bookings: "Bookings",
    today: "Today",
    upcoming: "Upcoming",
    all: "All",
    calendar: "Calendar",
    refresh: "Refresh",
    earnings: "Earnings",
    name: "Name",
    phone: "Phone",
    birth: "Birth details",
    question: "Question",
    status: "Status",
    actions: "Actions",
    markCompleted: "Mark completed",
    markMissed: "Mark missed",
    cancelBooking: "Cancel & free slot",
    confirmCancel: "Cancel this booking and release its slot?",
    blockSlot: "Reason to block (optional)",
    blockDay: "Block whole day",
    unblockDay: "Unblock whole day",
    unblock: "Unblock",
    noBookings: "No bookings found for this view.",
    notifyFailed: "Notification failed — call this customer",
    chatWhatsApp: "Chat on WhatsApp",
  },
  legal: {
    termsTitle: "Terms of Service",
    privacyTitle: "Privacy Policy",
    refundTitle: "Refund & Cancellation Policy",
    contactTitle: "Contact Us",
    lastUpdated: "Last updated",
  },
};

export type Dict = typeof en;

const te: Dict = {
  brand: "హస్త రేఖ",
  tagline: "మీ చేతిలోనే మీ భవిష్యత్తు",
  taglineTe: "Your destiny, written in your hands.",
  nav: {
    about: "మా గురించి",
    services: "సేవలు",
    how: "ఎలా పని చేస్తుంది",
    testimonials: "అభిప్రాయాలు",
    faq: "సాధారణ ప్రశ్నలు",
    book: "బుకింగ్ చేయండి",
    myBookings: "నా బుకింగ్‌లు",
    admin: "అడ్మిన్",
    signIn: "సైన్ ఇన్",
  },
  hero: {
    title: "మీ దినచర్య రేఖలను చదవండి",
    subtitle:
      "నమ్మకమైన జ్యోతిష్యుడితో వ్యక్తిగత ఫోన్ సంప్రదింపు. మీ జన్మ వివరాలను పంచుకోండి, సమయాన్ని ఎంచుకోండి, మీ జాతకంపై ఆధారపడి మార్గదర్శకత్వం పొందండి.",
    cta: "సంప్రదింపు బుకింగ్ చేయండి",
    price: "10 నిమిషాలకు కేవలం ₹9",
    trust: "UPI • కార్డులు • నెట్ బ్యాంకింగ్ • తక్షణ నిర్ధారణ",
    nextAvailable: "తదుపరి అందుబాటులో",
    imageAlt: "గ్రహ స్థానాలు మరియు రేఖలతో కూడిన ప్రాచీన బంగారు హస్త చిత్రం",
    planets: {
      guru: "గురు",
      shani: "శని",
      surya: "సూర్య",
      budha: "బుధ",
      shukra: "శుక్ర",
      chandra: "చంద్ర",
    },
  },
  about: {
    title: "జ్యోతిష్యుడి గురించి",
    body: "వివాహం, కెరీర్ మరియు ముఖ్యమైన జీవిత నిర్ణయాల కోసం మా జ్యోతిష్యుడు వేద జ్యోతిష్యం మరియు హస్త రేఖా శాస్త్ర మార్గదర్శకత్వం అందిస్తారు. ప్రతి పఠనం వ్యక్తిగతం, కరుణామయమైనది మరియు శాస్త్రీయ గ్రంథాలపై ఆధారపడి ఉంటుంది.",
    points: ["వేద జ్యోతిష్యం & హస్తరేఖ", "తెలుగు & ఇంగ్లీష్", "ఫోన్ సంప్రదింపులు"],
    imageAlt: "వేద జ్యోతిష్యుడి చిత్రం",
  },
  services: {
    title: "సేవలు",
    imageAlt: "క్లయింట్ హస్తరేఖను పరిశీలిస్తున్న జ్యోతిష్యుడు",
    items: [
      { name: "జాతక పఠనం", desc: "మీ అతిపెద్ద ప్రశ్నలకు జన్మ రాశి ఆధారిత మార్గదర్శకత్వం." },
      { name: "హస్త రేఖా శాస్త్రం", desc: "జీవన, శిరస్రేఖ, హృదయ, నిత్య రేఖలను ఫోన్‌లో అర్థం చేసుకుంటాం." },
      { name: "కుళిక శాస్త్రం", desc: "వివాహ నిర్ణయాలకు అనుకూలత మార్గదర్శకత్వం." },
      { name: "కెరీర్ & సమయం", desc: "ముఖ్యమైన నిర్ణయాలకు ముహూర్తం మరియు సమయ సలహా." },
    ],
  },
  palmExplorer: {
    title: "ప్రధానమైన నాలుగు హస్త రేఖలను తెలుసుకోండి",
    subtitle: "చేతిపై ఉన్న రేఖను లేదా కింది బటన్‌ను నొక్కి దాని అర్థాన్ని చూడండి.",
    svgAria: "ప్రధానమైన నాలుగు హస్త రేఖలతో చేతి చిత్రం",
    cta: "పఠనం బుకింగ్ చేయండి",
    lines: {
      life: {
        name: "జీవన రేఖ",
        desc: "బొటనవేలు కింద వంపుగా ఉండి, మీ దైనందిన శక్తి, మార్పులకు అనుగుణంగా సర్దుబాటు మరియు జీవిత ముఖ్య మలుపులను సూచిస్తుంది.",
      },
      head: {
        name: "శిరస్రేఖ",
        desc: "చేతి మధ్యభాగంలో ఉండి, మీ ఆలోచనా విధానం, ఏకాగ్రత మరియు ముఖ్య నిర్ణయాల శైలిని సూచిస్తుంది.",
      },
      heart: {
        name: "హృదయ రేఖ",
        desc: "వేళ్ల కింద భాగంలో ఉండి, మీ భావోద్వేగ స్వభావం, అనుబంధాలు మరియు సంబంధాల విలువలను సూచిస్తుంది.",
      },
      fate: {
        name: "భాగ్య రేఖ",
        desc: "చేతి మధ్య నుండి పైకి సాగి, కెరీర్ దిశ, లక్ష్యం మరియు ముఖ్య విజయాల సమయాన్ని సూచిస్తుంది.",
      },
    },
  },
  how: {
    title: "ఎలా పని చేస్తుంది",
    steps: [
      { title: "సమయాన్ని ఎంచుకోండి", desc: "తదుపరి 14 రోజుల్లో ఒక సమయాన్ని ఎంచుకోండి." },
      { title: "జన్మ వివరాలు ఇవ్వండి", desc: "మీ జన్మ తేదీ, సమయం, స్థలం నమోదు చేయండి." },
      {
        title: "₹9 చెల్లించండి మరియు కాల్ పొందండి",
        desc: "సురక్షితంగా చెల్లించండి. జ్యోతిష్యుడు మీకు 10 నిమిషాలు కాల్ చేస్తారు.",
      },
    ],
  },
  faq: {
    title: "సాధారణ ప్రశ్నలు",
    items: [
      { q: "సంప్రదింపు ఎలా జరుగుతుంది?", a: "మీరు 30 నిమిషాల స్లాట్ బుకింగ్ చేసి ₹9 ఆన్‌లైన్‌లో చెల్లిస్తారు. మీ స్లాట్ సమయానికి జ్యోతిష్యుడు మీ ఫోన్‌కు 10 నిమిషాల వ్యక్తిగత పఠనం కోసం కాల్ చేస్తారు." },
      { q: "ఏ చెల్లింపు పద్ధతులు ఆమోదయోగ్యమైనవి?", a: "Razorpay ద్వారా UPI, క్రెడిట్/డెబిట్ కార్డులు మరియు నెట్ బ్యాంకింగ్." },
      { q: "నేను కాల్ మిస్ చేస్తే ఏమవుతుంది?", a: "మీ ఫోన్ అందుబాటులో ఉంచండి. జ్యోతిష్యుడు మిమ్మల్ని చేరుకోలేకపోతే, మమ్మల్ని సంప్రదించండి — రీఫండ్ విధానం ప్రకారం రీషెడ్యూల్ లేదా రీఫండ్ చేస్తాం." },
      { q: "నా జన్మ సమాచారం సురక్షితంగా ఉందా?", a: "అవును. మీ వివరాలు మీ పఠనానికి మాత్రమే ఉపయోగిస్తారు, ఎప్పుడూ పంచబడవు. మా గోప్యతా విధానం చూడండి." },
      { q: "నా బుకింగ్ రద్దు చేయవచ్చా?", a: "రద్దులు మాన్యువల్‌గా నిర్వహిస్తాం. దయచేసి మీ స్లాట్‌కు కనీసం 2 గంటల ముందు మమ్మల్ని సంప్రదించండి." },
    ],
  },
  disclaimer:
    "జ్యోతిష్య మార్గదర్శకత్వం మార్గదర్శకత్వం మరియు వినోద ప్రయోజనాల కోసం మాత్రమే, వైద్య, చట్టపరమైన లేదా ఆర్థిక సలహాకు ప్రత్యామ్నాయం కాదు.",
  footer: {
    rights: "సర్వ హక్కులు రిజర్వ్ చేయబడ్డాయి.",
    links: { terms: "నియమాలు", privacy: "గోప్యత", refund: "రీఫండ్ విధానం", contact: "సంప్రదించండి" },
  },
  book: {
    title: "మీ సంప్రదింపు బుకింగ్ చేయండి",
    stepSlot: "స్లాట్ ఎంచుకోండి",
    stepDetails: "మీ వివరాలు",
    stepPay: "నిర్ధారణ",
    available: "అందుబాటులో ఉంది",
    held: "కేటాయించబడింది",
    booked: "బుకింగ్ అయింది",
    blocked: "బ్లాక్ చేయబడింది",
    past: "గతమైంది",
    name: "పూర్తి పేరు",
    phone: "ఫోన్ నంబర్",
    dob: "జన్మ తేదీ",
    tob: "జన్మ సమయం",
    tobUnknown: "నాకు తెలియదు",
    pob: "జన్మ స్థలం",
    question: "మీ ప్రశ్న (ఐచ్ఛికం)",
    questionPh: "ఉదా. వివాహం, కెరీర్, సమయం...",
    continue: "కొనసాగించండి",
    payNow: "బుకింగ్ నిర్ధారించండి · ₹9",
    processing: "బుకింగ్ నిర్ధారిస్తోంది...",
    holdNote: "మీ వివరాలను సరిచూసి బుకింగ్ నిర్ధారించండి. ₹9 ఫీజును నిర్ధారణ తర్వాత WhatsApp QR ద్వారా చెల్లించవచ్చు.",
  },
  confirmation: {
    title: "బుకింగ్ నిర్ధారించబడింది",
    willCall: "జ్యోతిష్యుడు మీకు కాల్ చేస్తారు",
    at: "సమయం",
    bookingId: "బుకింగ్ ID",
    note: "మీ ఫోన్ అందుబాటులో ఉంచండి. సంప్రదింపు సుమారు 10 నిమిషాలు ఉంటుంది.",
    viewBookings: "నా బుకింగ్‌లు",
    bookAnother: "మరొక స్లాట్ బుకింగ్ చేయండి",
    sendWhatsApp: "WhatsAppలో బుకింగ్ వివరాలు పంపండి",
    whatsappHint: "WhatsAppలో Send నొక్కి, మీ చేతుల స్పష్టమైన ఫోటోలు పంపి, QR ద్వారా ₹9 చెల్లించండి.",
    copyId: "కాపీ",
    copied: "కాపీ అయింది!",
  },
  myBookings: {
    title: "నా బుకింగ్‌లు",
    upcoming: "రాబోయేవి",
    past: "గతమైనవి",
    empty: "ఇంకా బుకింగ్‌లు లేవు.",
    sendWhatsApp: "WhatsAppలో వివరాలు పంపండి",
    status: {
      pending: "పెండింగ్",
      confirmed: "నిర్ధారించబడింది",
      completed: "పూర్తయింది",
      missed: "మిస్ అయింది",
      cancelled: "రద్దు చేయబడింది",
      expired: "గడువు ముగిసింది",
    },
  },
  admin: {
    title: "అడ్మిన్ డాష్‌బోర్డ్",
    bookings: "బుకింగ్‌లు",
    today: "ఈరోజు",
    upcoming: "రాబోయేవి",
    all: "అన్నీ",
    calendar: "క్యాలెండర్",
    refresh: "రిఫ్రెష్",
    earnings: "ఆదాయం",
    name: "పేరు",
    phone: "ఫోన్",
    birth: "జన్మ వివరాలు",
    question: "ప్రశ్న",
    status: "స్థితి",
    actions: "చర్యలు",
    markCompleted: "పూర్తయింది అని గుర్తించండి",
    markMissed: "మిస్ అయింది అని గుర్తించండి",
    cancelBooking: "రద్దు & స్లాట్ విడుదల",
    confirmCancel: "ఈ బుకింగ్‌ను రద్దు చేసి స్లాట్‌ను విడుదల చేయాలా?",
    blockSlot: "బ్లాక్ కారణం (ఐచ్ఛికం)",
    blockDay: "రోజంతా బ్లాక్ చేయండి",
    unblockDay: "రోజంతా అన్‌బ్లాక్ చేయండి",
    unblock: "అన్‌బ్లాక్",
    noBookings: "ఈ విభాగంలో బుకింగ్‌లు లేవు.",
    notifyFailed: "నోటిఫికేషన్ విఫలమైంది — ఈ కస్టమర్‌కు కాల్ చేయండి",
    chatWhatsApp: "WhatsAppలో చాట్",
  },
  legal: {
    termsTitle: "సేవా నిబంధనలు",
    privacyTitle: "గోప్యతా విధానం",
    refundTitle: "రీఫండ్ & రద్దు విధానం",
    contactTitle: "మమ్మల్ని సంప్రదించండి",
    lastUpdated: "చివరిగా నవీకరించబడింది",
  },
};

const dicts: Record<Lang, Dict> = { en, te };

interface I18nCtx {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: Dict;
}

const Ctx = createContext<I18nCtx>({ lang: "en", setLang: () => {}, t: en });

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    const saved = localStorage.getItem("hr-lang") as Lang | null;
    if (saved === "te" || saved === "en") setLangState(saved);
  }, []);

  const setLang = (l: Lang) => {
    setLangState(l);
    localStorage.setItem("hr-lang", l);
  };

  return <Ctx.Provider value={{ lang, setLang, t: dicts[lang] }}>{children}</Ctx.Provider>;
}

export function useI18n() {
  return useContext(Ctx);
}
