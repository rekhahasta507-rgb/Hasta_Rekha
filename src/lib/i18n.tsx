"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";

export type Lang = "en" | "te";

const en = {
  brand: "Hasta Rekha",
  tagline: "మీ చేతిలోనే మీ భవిష్యత్తు",
  taglineTe: "Your destiny, written in your hands.",
  nav: {
    about: "About",
    services: "Services",
    how: "How it works",
    testimonials: "Reviews",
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
    price: "Just ₹9 for 10 mins",
    trust: "UPI payment • Personal phone reading • Verified booking",
    nextAvailable: "Next available",
    imageAlt: "Antique gold line engraving of a palm with planetary mounts",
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
    title: "About the Astrologer",
    body: "With deep practice in Vedic astrology and Hasta Rekha Shastra, our astrologer guides clients through life decisions covering marriage, career, and auspicious timing. Every reading is personal, compassionate, and grounded in classical texts.",
    points: ["Vedic Astrology & Palmistry", "Telugu & English", "Phone Consultations"],
    imageAlt: "Portrait of the Vedic astrologer",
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
    svgAria: "Interactive diagram of the four major palm lines",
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
      {
        q: "How does the consultation work?",
        a: "Choose an available slot at least 2 hours ahead, pay ₹9 via UPI, enter your 12-digit UTR number, and send clear photos of your left and right palms on WhatsApp. Once the astrologer verifies your payment, they call your phone at your slot time for a 10-minute personal reading.",
      },
      {
        q: "What payment methods are accepted?",
        a: "UPI payments (Google Pay, PhonePe, Paytm, BHIM, or any UPI app) using the QR code or UPI ID shown at checkout. Enter the 12-digit UTR reference after paying.",
      },
      {
        q: "What if I miss the call?",
        a: "Please keep your phone reachable. If the astrologer cannot reach you, contact us within 24 hours and we will reschedule once or refund as per our refund policy.",
      },
      {
        q: "Are my birth details and palm photos safe?",
        a: "Yes. Your birth details, UTR reference, and palm photos are used only to verify payment and prepare your reading, and are never shared. See our Privacy Policy.",
      },
      {
        q: "Can I cancel my booking?",
        a: "Unpaid pending holds expire automatically after 30 minutes (or can be cancelled before submitting UTR). For verified bookings, contact us at least 2 hours before your slot.",
      },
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
    stepPay: "Payment",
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
    payNow: "Pay ₹9",
    processing: "Processing payment...",
    creatingHold: "Holding slot...",
    holdNote: "Your slot is held for 30 minutes while you pay ₹9 via UPI and submit your 12-digit UTR.",
    minAdvanceNote: "Slots can be booked at least 2 hours in advance.",
    bookingIdLabel: "Booking ID",
    upiNotConfigured: "UPI payment is not configured yet. Please contact support or try again later.",
    scanQr: "Scan & pay ₹9 with any UPI app",
    upiIdLabel: "UPI ID",
    copyUpi: "Copy",
    copied: "Copied!",
    payWithUpiApp: "Pay with UPI app",
    utrLabel: "12-digit UTR number",
    utrPlaceholder: "Enter 12-digit UTR (digits only)",
    utrHint: "After paying ₹9, enter the 12-digit UTR / transaction reference from your UPI app. Your slot stays held until the astrologer verifies payment.",
    utrInvalid: "Please enter a valid 12-digit numeric UTR.",
    utrSubmit: "Submit UTR",
    submittingUtr: "Submitting UTR...",
    openUnpaidBanner: "You already have an open unpaid booking held",
    resumePayment: "Resume payment",
    cancelPending: "Cancel unpaid hold",
  },
  confirmation: {
    title: "Booking confirmed",
    awaitingTitle: "UTR submitted — verification pending",
    awaitingNote:
      "We received your 12-digit UTR. Your slot remains held while the astrologer verifies your ₹9 UPI payment.",
    utrLabel: "Submitted UTR",
    willCall: "The astrologer will call you on",
    at: "at",
    bookingId: "Booking ID",
    note: "Please keep your phone reachable. The consultation lasts about 10 minutes.",
    viewBookings: "My bookings",
    bookAnother: "Book another slot",
    sendWhatsApp: "Send palm photos on WhatsApp",
    whatsappHint: "Tap above to open WhatsApp and attach clear photos of your left and right palms.",
    completePayment: "Complete UPI payment",
    copyId: "Copy",
    copied: "Copied!",
  },
  myBookings: {
    title: "My bookings",
    upcoming: "Upcoming",
    past: "Past",
    empty: "No bookings yet.",
    sendWhatsApp: "Send palm photos on WhatsApp",
    completePayment: "Complete payment",
    viewBooking: "View booking",
    status: {
      pending: "Pending payment",
      awaiting_verification: "Awaiting verification",
      confirmed: "Confirmed",
      completed: "Completed",
      missed: "Missed",
      cancelled: "Cancelled",
      expired: "Expired",
    },
  },
  admin: {
    title: "Admin dashboard",
    pendingVerification: "Pending payment verification",
    paymentReceived: "Payment received",
    notReceived: "Not received",
    utr: "UTR",
    today: "Today",
    calendar: "Calendar",
    earnings: "Earnings",
    name: "Name",
    phone: "Phone",
    birth: "Birth details",
    question: "Question",
    status: "Status",
    actions: "Actions",
    markCompleted: "Mark completed",
    markMissed: "Mark missed",
    blockSlot: "Block slot",
    unblock: "Unblock",
    noBookings: "No bookings for this day.",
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
    trust: "UPI చెల్లింపు • వ్యక్తిగత ఫోన్ పఠనం • ధృవీకరించిన బుకింగ్",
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
      {
        q: "సంప్రదింపు ఎలా జరుగుతుంది?",
        a: "కనీసం 2 గంటల ముందుగా అందుబాటులో ఉన్న స్లాట్‌ను ఎంచుకుని, UPI ద్వారా ₹9 చెల్లించి, 12 అంకెల UTR నమోదు చేసి, WhatsAppలో మీ ఎడమ మరియు కుడి చేతుల స్పష్టమైన ఫోటోలను పంపండి. జ్యోతిష్యుడు చెల్లింపును ధృవీకరించిన తర్వాత మీ స్లాట్ సమయానికి 10 నిమిషాల ఫోన్ కాల్ చేస్తారు.",
      },
      {
        q: "ఏ చెల్లింపు పద్ధతులు ఆమోదయోగ్యమైనవి?",
        a: "చెక్అవుట్ వద్ద చూపిన QR కోడ్ లేదా UPI ID ద్వారా UPI చెల్లింపులు (Google Pay, PhonePe, Paytm, BHIM లేదా ఏదైనా UPI యాప్). చెల్లించిన తర్వాత 12 అంకెల UTR నమోదు చేయండి.",
      },
      {
        q: "నేను కాల్ మిస్ చేస్తే ఏమవుతుంది?",
        a: "మీ ఫోన్ అందుబాటులో ఉంచండి. జ్యోతిష్యుడు మిమ్మల్ని చేరుకోలేకపోతే, 24 గంటల్లో మమ్మల్ని సంప్రదించండి — రీఫండ్ విధానం ప్రకారం రీషెడ్యూల్ లేదా రీఫండ్ చేస్తాం.",
      },
      {
        q: "నా జన్మ వివరాలు మరియు హస్త ఫోటోలు సురక్షితంగా ఉన్నాయా?",
        a: "అవును. మీ జన్మ వివరాలు, UTR నంబర్ మరియు హస్త ఫోటోలు చెల్లింపు ధృవీకరణ మరియు మీ పఠనానికి మాత్రమే ఉపయోగిస్తాం, ఎప్పుడూ పంచబడవు. మా గోప్యతా విధానం చూడండి.",
      },
      {
        q: "నా బుకింగ్ రద్దు చేయవచ్చా?",
        a: "చెల్లించని పెండింగ్ హోల్డ్‌లు 30 నిమిషాల్లో రద్దవుతాయి (లేదా UTR సమర్పించడానికి ముందు రద్దు చేయవచ్చు). ధృవీకరించబడిన బుకింగ్‌ల కోసం మీ స్లాట్‌కు కనీసం 2 గంటల ముందు సంప్రదించండి.",
      },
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
    stepPay: "చెల్లింపు",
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
    payNow: "₹9 చెల్లించండి",
    processing: "చెల్లింపు ప్రాసెస్ అవుతోంది...",
    creatingHold: "స్లాట్ కేటాయిస్తోంది...",
    holdNote: "మీరు UPI ద్వారా ₹9 చెల్లించి 12 అంకెల UTR నమోదు చేసే వరకు మీ స్లాట్ 30 నిమిషాలు కేటాయించబడుతుంది.",
    minAdvanceNote: "స్లాట్ సమయానికి కనీసం 2 గంటల ముందుగా బుకింగ్ చేసుకోవాలి.",
    bookingIdLabel: "బుకింగ్ ID",
    upiNotConfigured: "UPI చెల్లింపు ఇంకా సెటప్ చేయబడలేదు. దయచేసి మమ్మల్ని సంప్రదించండి లేదా తర్వాత ప్రయత్నించండి.",
    scanQr: "ఏదైనా UPI యాప్‌తో స్కాన్ చేసి ₹9 చెల్లించండి",
    upiIdLabel: "UPI ID",
    copyUpi: "కాపీ",
    copied: "కాపీ అయింది!",
    payWithUpiApp: "UPI యాప్‌తో చెల్లించండి",
    utrLabel: "12 అంకెల UTR నంబర్",
    utrPlaceholder: "12 అంకెల UTR నమోదు చేయండి",
    utrHint: "₹9 చెల్లించిన తర్వాత మీ UPI యాప్‌లోని 12 అంకెల UTR నంబర్‌ను నమోదు చేయండి. జ్యోతిష్యుడు చెల్లింపును ధృవీకరించే వరకు స్లాట్ కేటాయించబడి ఉంటుంది.",
    utrInvalid: "దయచేసి చెల్లుబాటు అయ్యే 12 అంకెల సంఖ్యా UTR నమోదు చేయండి.",
    utrSubmit: "UTR సమర్పించండి",
    submittingUtr: "UTR సమర్పిస్తోంది...",
    openUnpaidBanner: "మీకు ఇప్పటికే చెల్లించని బుకింగ్ కేటాయించబడి ఉంది",
    resumePayment: "చెల్లింపు కొనసాగించండి",
    cancelPending: "పెండింగ్ బుకింగ్ రద్దు చేయండి",
  },
  confirmation: {
    title: "బుకింగ్ నిర్ధారించబడింది",
    awaitingTitle: "UTR సమర్పించబడింది — ధృవీకరణ పెండింగ్లో ఉంది",
    awaitingNote:
      "మీ 12 అంకెల UTR మాకు అందింది. జ్యోతిష్యుడు మీ ₹9 UPI చెల్లింపును ధృవీకరించే వరకు మీ స్లాట్ కేటాయించబడి ఉంటుంది.",
    utrLabel: "సమర్పించిన UTR",
    willCall: "జ్యోతిష్యుడు మీకు కాల్ చేస్తారు",
    at: "సమయం",
    bookingId: "బుకింగ్ ID",
    note: "మీ ఫోన్ అందుబాటులో ఉంచండి. సంప్రదింపు సుమారు 10 నిమిషాలు ఉంటుంది.",
    viewBookings: "నా బుకింగ్‌లు",
    bookAnother: "మరొక స్లాట్ బుకింగ్ చేయండి",
    sendWhatsApp: "WhatsAppలో హస్త ఫోటోలు పంపండి",
    whatsappHint: "WhatsApp తెరిచి మీ ఎడమ మరియు కుడి చేతుల స్పష్టమైన ఫోటోలను పంపడానికి పై బటన్‌ను నొక్కండి.",
    completePayment: "UPI చెల్లింపు పూర్తి చేయండి",
    copyId: "కాపీ",
    copied: "కాపీ అయింది!",
  },
  myBookings: {
    title: "నా బుకింగ్‌లు",
    upcoming: "రాబోయేవి",
    past: "గతమైనవి",
    empty: "ఇంకా బుకింగ్‌లు లేవు.",
    sendWhatsApp: "WhatsAppలో హస్త ఫోటోలు పంపండి",
    completePayment: "చెల్లింపు పూర్తి చేయండి",
    viewBooking: "బుకింగ్ చూడండి",
    status: {
      pending: "చెల్లింపు పెండింగ్",
      awaiting_verification: "ధృవీకరణ పెండింగ్",
      confirmed: "నిర్ధారించబడింది",
      completed: "పూర్తయింది",
      missed: "మిస్ అయింది",
      cancelled: "రద్దు చేయబడింది",
      expired: "గడువు ముగిసింది",
    },
  },
  admin: {
    title: "అడ్మిన్ డాష్‌బోర్డ్",
    pendingVerification: "ధృవీకరణ కోసం వేచి ఉన్న చెల్లింపులు",
    paymentReceived: "చెల్లింపు అందింది",
    notReceived: "అందలేదు",
    utr: "UTR",
    today: "ఈరోజు",
    calendar: "క్యాలెండర్",
    earnings: "ఆదాయం",
    name: "పేరు",
    phone: "ఫోన్",
    birth: "జన్మ వివరాలు",
    question: "ప్రశ్న",
    status: "స్థితి",
    actions: "చర్యలు",
    markCompleted: "పూర్తయింది అని గుర్తించండి",
    markMissed: "మిస్ అయింది అని గుర్తించండి",
    blockSlot: "స్లాట్ బ్లాక్ చేయండి",
    unblock: "అన్‌బ్లాక్",
    noBookings: "ఈ రోజు బుకింగ్‌లు లేవు.",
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
