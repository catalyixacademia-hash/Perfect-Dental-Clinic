/** Curated imagery & marketing copy from the original Perfect Dental website */

const img = (id: string, w = 800) =>
  `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=85`;

export const websiteImages = {
  hero: "/images/dental_hero.png",
  heroAlt: "/images/happy_patient.png",
  aboutClinic: "/images/dental_hero.png",
  aboutCare: "/images/dental_consultation.png",
  technology: "/images/dental_treatment.png",
  reception: "/images/dental_hero.png",
  chair: "/images/dental_treatment.png",
  sterilization: "/images/dental_surgery.png",
  ctaBg: "/images/happy_patient.png",
};

export const categoryImages: Record<string, string> = {
  Preventive: "/images/teeth_cleaning.png",
  Restorative: "/images/dental_treatment.png",
  Endodontics: "/images/dental_consultation.png",
  Surgery: "/images/dental_surgery.png",
  Implants: "/images/dental_implants.png",
  Orthodontics: "/images/braces.png",
  Cosmetic: "/images/happy_patient.png",
  Prosthodontics: "/images/dental_treatment.png",
};

export const dentistPhotos: Record<string, string> = {
  d1: "/images/dentist_portrait.png",
  d2: "/images/dentist_female_portrait.png",
  d3: "/images/dentist_portrait.png",
};

export const galleryImages = [
  { src: websiteImages.aboutClinic, alt: "Modern dental clinic interior at Perfect Dental Pokhara", caption: "Reception & waiting lounge" },
  { src: websiteImages.chair, alt: "Dental treatment room with advanced equipment", caption: "Treatment suites" },
  { src: websiteImages.aboutCare, alt: "Dentist consulting with patient", caption: "Private consultations" },
  { src: websiteImages.technology, alt: "Professional teeth cleaning procedure", caption: "Preventive care" },
  { src: websiteImages.sterilization, alt: "Dental hygiene and whitening care", caption: "Cosmetic dentistry" },
  { src: websiteImages.heroAlt, alt: "Dentist providing gentle patient care", caption: "Patient-first approach" },
];

export const featureHighlights = [
  {
    title: "Expert Specialists",
    description:
      "Our clinic is staffed by highly qualified MDS specialists in Orthodontics, Endodontics, and Oral Surgery from top universities.",
    accent: "border-t-brand-500",
    iconBg: "bg-brand-50 text-brand-700",
  },
  {
    title: "Advanced Sterilization",
    description:
      "We strictly adhere to 4-step B-class autoclave sterilization ensuring zero cross-contamination and hospital-grade safety.",
    accent: "border-t-accent-500",
    iconBg: "bg-accent-500/10 text-accent-600",
  },
  {
    title: "Affordable Pricing",
    description:
      "Transparent standard pricing in NPR with zero hidden charges. We provide customized flexible treatment payment plans.",
    accent: "border-t-stone-400",
    iconBg: "bg-stone-100 text-stone-700",
  },
];

export const aboutFeatures = [
  { title: "Digital X-Rays", desc: "Low radiation precise diagnostics" },
  { title: "Painless RCT", desc: "Single visit rotary endodontics" },
  { title: "Braces & Aligners", desc: "Custom smile makeovers" },
  { title: "Premium Implants", desc: "Permanent tooth replacements" },
];

export const patientReviews = [
  {
    name: "Rajesh Hamal",
    comment:
      "Best dental care in Pokhara! The scaling and composite filling were painless. Highly professional doctors.",
    rating: 5,
    date: "2 weeks ago",
    avatar: img("photo-1507003211169-0a1dd7228f2d", 100),
  },
  {
    name: "Pooja Sharma",
    comment:
      "My root canal treatment was seamless. Perfect Dental Care Center is absolutely top-notch in hygiene and technology.",
    rating: 5,
    date: "1 month ago",
    avatar: img("photo-1494790108377-be9c29b29330", 100),
  },
  {
    name: "Sandeep Lamichhane",
    comment:
      "Got my braces consultation here. The staff is extremely welcoming and transparent with pricing.",
    rating: 5,
    date: "3 months ago",
    avatar: img("photo-1500648767791-00dcc994a43e", 100),
  },
];

export const faqItems = [
  {
    q: "What should I expect on my first visit?",
    a: "Your initial visit includes a thorough oral examination, digital X-rays if required, and a consultation with our dental specialist to create a personalized treatment plan.",
  },
  {
    q: "Is Root Canal Treatment painful?",
    a: "With our modern local anesthesia and rotary endodontics, root canal treatments at Perfect Dental Care Center are virtually painless and extremely comfortable.",
  },
  {
    q: "Do you accept health insurance or digital payments?",
    a: "Yes, we accept major digital wallets like eSewa, Khalti, ConnectIPS, Visa/Mastercard, as well as affiliated corporate insurance claims.",
  },
  {
    q: "How often should I get professional teeth cleaning?",
    a: "We recommend scheduling a dental checkup and professional scaling every 6 months to prevent plaque buildup and gum diseases.",
  },
];

export const paymentMethods = [
  { name: "eSewa", color: "bg-green-600" },
  { name: "Khalti", color: "bg-purple-600" },
  { name: "ConnectIPS", color: "bg-blue-700" },
  { name: "Visa / Mastercard", color: "bg-stone-800" },
  { name: "Cash", color: "bg-brand-700" },
  { name: "Insurance", color: "bg-amber-600" },
];

export const clinicExtras = {
  whatsapp: "9779846000001",
  fullAddress: "Lakeside Road, Pokhara-6, Kaski District, Gandaki Province, Nepal. Opposite to Himalayan Bank.",
  mapsQuery: "Perfect+Dental+Lakeside+Pokhara",
  tagline: "Care Center Pokhara",
  heroBadge: "Top Rated Dental Care in Kaski, Pokhara",
};
