import { useState } from "react";
import { useStore, uid } from "../store";
import { Badge, Button, Card, Input, Label, Modal, Select, Textarea } from "../components/UI";
import {
  IconArrowRight,
  IconCalendar,
  IconClock,
  IconDashboard,
  IconMapPin,
  IconPhone,
  IconSearch,
  IconShield,
  IconStar,
  IconStethoscope,
  IconTooth,
  IconWhatsApp,
} from "../components/Icon";
import type { Appointment, Patient, Treatment } from "../types";
import { cn } from "../utils/cn";
import {
  aboutFeatures,
  categoryImages,
  clinicExtras,
  dentistPhotos,
  faqItems,
  featureHighlights,
  galleryImages,
  patientReviews,
  paymentMethods,
  websiteImages,
} from "../data/websiteContent";

function SectionLabel({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-block text-[11px] font-semibold uppercase tracking-[0.2em] text-brand-600 mb-3", className)}>
      {children}
    </span>
  );
}

function SectionTitle({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <h2 className={cn("font-display text-3xl sm:text-4xl font-semibold text-stone-900 tracking-tight leading-tight", className)}>
      {children}
    </h2>
  );
}

const featureIcons = [IconStethoscope, IconShield, IconTooth];

const navLinks = [
  { href: "#about", label: "About Clinic" },
  { href: "#services", label: "Treatments & Pricing" },
  { href: "#gallery", label: "Our Clinic" },
  { href: "#doctors", label: "Our Doctors" },
  { href: "#reviews", label: "Patient Reviews" },
  { href: "#faq", label: "FAQs" },
];

export default function Website({ onSwitchToAdmin, onSwitchToSpecs }: { onSwitchToAdmin: () => void; onSwitchToSpecs?: () => void }) {
  const { settings, treatments, dentists, patients, appointments, invoices, setState, log } = useStore();

  const [bookingModal, setBookingModal] = useState(false);
  const [lookupModal, setLookupModal] = useState(false);
  const [mobileNav, setMobileNav] = useState(false);
  const [activeTab, setActiveTab] = useState("all");
  const [faqOpen, setFaqOpen] = useState<number | null>(0);

  const [step, setStep] = useState(1);
  const [selTreatment, setSelTreatment] = useState(treatments[0]?.id || "");
  const [selDentist, setSelDentist] = useState(dentists[0]?.id || "");
  const [selDate, setSelDate] = useState(new Date(Date.now() + 86400000).toISOString().slice(0, 10));
  const [selTime, setSelTime] = useState("10:00");

  const [patientName, setPatientName] = useState("");
  const [patientPhone, setPatientPhone] = useState("+977-");
  const [patientEmail, setPatientEmail] = useState("");
  const [patientGender, setPatientGender] = useState<"Male" | "Female" | "Other">("Male");
  const [patientNotes, setPatientNotes] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState<{ id: string; time: string; date: string } | null>(null);

  const [lookupPhone, setLookupPhone] = useState("+977-9812345001");
  const [lookupResult, setLookupResult] = useState<{ patient: Patient; appts: Appointment[]; bills: typeof invoices } | null | "not_found">(null);

  const categories = ["all", ...Array.from(new Set(treatments.map((t) => t.category)))];
  const filteredTreatments = activeTab === "all" ? treatments : treatments.filter((t) => t.category === activeTab);

  const openBooking = (opts?: { treatmentId?: string; dentistId?: string }) => {
    setBookingSuccess(null);
    setStep(1);
    if (opts?.treatmentId) setSelTreatment(opts.treatmentId);
    if (opts?.dentistId) setSelDentist(opts.dentistId);
    setBookingModal(true);
  };

  const handleBook = () => {
    if (!patientName || !patientPhone || patientPhone === "+977-") {
      alert("Please enter your Name and valid Phone Number.");
      return;
    }

    let p = patients.find((x) => x.phone === patientPhone);
    const pId = p ? p.id : uid("p");

    if (!p) {
      p = {
        id: pId,
        name: patientName,
        phone: patientPhone,
        email: patientEmail || undefined,
        gender: patientGender,
        dob: "1995-01-01",
        address: "Pokhara, Nepal",
        registeredAt: new Date().toISOString().slice(0, 10),
      };
      setState((s) => ({ ...s, patients: [p!, ...s.patients] }));
      log("Website registration", patientName);
    }

    const tObj = treatments.find((x) => x.id === selTreatment);
    const newAppt: Appointment = {
      id: uid("a"),
      patientId: pId,
      dentistId: selDentist,
      treatmentId: selTreatment,
      date: selDate,
      time: selTime,
      duration: tObj?.duration || 30,
      status: "Scheduled",
      notes: patientNotes ? `Online Booking: ${patientNotes}` : "Online Website Booking",
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setState((s) => ({ ...s, appointments: [newAppt, ...s.appointments] }));
    log("Website booking", `Appointment #${newAppt.id} for ${patientName}`);
    setBookingSuccess({ id: newAppt.id, date: selDate, time: selTime });
  };

  const handleLookup = () => {
    const p = patients.find((x) => x.phone === lookupPhone || x.phone.includes(lookupPhone.replace("+977-", "")));
    if (!p) {
      setLookupResult("not_found");
      return;
    }
    const appts = appointments.filter((a) => a.patientId === p.id).sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
    const bills = invoices.filter((i) => i.patientId === p.id).sort((a, b) => b.date.localeCompare(a.date));
    setLookupResult({ patient: p, appts, bills });
  };

  const phoneHref = `tel:${settings.phone.replace(/[\s-]/g, "")}`;
  const whatsappHref = `https://wa.me/${clinicExtras.whatsapp}`;

  return (
    <div className="min-h-screen bg-cream text-stone-800 selection:bg-brand-600 selection:text-white">
      {/* Top bar */}
      <div className="bg-brand-900 text-brand-100/90 text-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-9 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4 min-w-0 flex-wrap">
            <a href={phoneHref} className="flex items-center gap-1.5 hover:text-white transition">
              <IconPhone className="w-3.5 h-3.5 text-brand-300 shrink-0" />
              {settings.phone}
            </a>
            <span className="hidden sm:flex items-center gap-1.5 truncate opacity-90">
              <IconMapPin className="w-3.5 h-3.5 shrink-0 text-brand-300" />
              {settings.address}
            </span>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <span className="hidden md:flex items-center gap-1.5 opacity-90">
              <IconClock className="w-3.5 h-3.5 text-brand-300" />
              {settings.hours}
            </span>
            <button
              onClick={() => setLookupModal(true)}
              className="bg-brand-800 hover:bg-brand-700 text-white font-medium px-2.5 py-1 rounded-md transition flex items-center gap-1"
            >
              <IconSearch className="w-3 h-3" />
              Patient Check-In
            </button>
          </div>
        </div>
      </div>

      {/* Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md shadow-sm border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-[76px] flex items-center justify-between gap-4">
          <a href="#" className="flex items-center gap-3 group shrink-0">
            <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-brand-600 to-brand-800 text-white flex items-center justify-center shadow-md group-hover:scale-[1.02] transition-transform">
              <IconTooth className="w-6 h-6" />
            </div>
            <div>
              <span className="font-display text-xl font-semibold text-stone-900 leading-tight block">Perfect Dental</span>
              <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-brand-600 block">{clinicExtras.tagline}</span>
            </div>
          </a>

          <nav className="hidden xl:flex items-center gap-1">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} className="px-3 py-2 text-sm font-medium text-stone-600 hover:text-brand-700 rounded-lg hover:bg-brand-50 transition">
                {l.label}
              </a>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={onSwitchToAdmin}
              className="border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 font-semibold hidden sm:inline-flex"
              title="Switch to Clinic Admin Dashboard"
            >
              <IconDashboard className="w-4 h-4" />
              Admin Portal
            </Button>
            <Button onClick={() => openBooking()} className="bg-brand-700 hover:bg-brand-800 text-white font-semibold shadow-sm hidden sm:inline-flex">
              <IconCalendar className="w-4 h-4" />
              Book Appointment
            </Button>
            <button onClick={() => setMobileNav(!mobileNav)} className="xl:hidden p-2 rounded-lg hover:bg-stone-100" aria-label="Menu">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {mobileNav ? <path strokeLinecap="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /> : <path strokeLinecap="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
              </svg>
            </button>
          </div>
        </div>

        {mobileNav && (
          <div className="xl:hidden border-t border-stone-100 bg-white px-4 py-4 space-y-1">
            {navLinks.map((l) => (
              <a key={l.href} href={l.href} onClick={() => setMobileNav(false)} className="block px-3 py-2.5 text-sm font-medium text-stone-700 hover:bg-brand-50 rounded-lg">
                {l.label}
              </a>
            ))}
            <Button
              variant="outline"
              onClick={() => { setMobileNav(false); onSwitchToAdmin(); }}
              className="w-full mt-2 border-brand-200 text-brand-700 bg-brand-50 hover:bg-brand-100 justify-center"
            >
              <IconDashboard className="w-4 h-4" />
              Admin Portal
            </Button>
            <Button onClick={() => { setMobileNav(false); openBooking(); }} className="w-full mt-2 bg-brand-700 text-white justify-center">
              Book Appointment
            </Button>
          </div>
        )}
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-900 via-brand-800 to-brand-950 text-white">
        <div className="absolute inset-0 opacity-20">
          <img src={websiteImages.hero} alt="" className="w-full h-full object-cover" aria-hidden />
          <div className="absolute inset-0 bg-gradient-to-r from-brand-950 via-brand-900/95 to-brand-900/70" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 relative">
          <div className="grid lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6 animate-fade-up">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold uppercase tracking-wider text-brand-100">
                <IconShield className="w-3.5 h-3.5 text-brand-300" />
                {clinicExtras.heroBadge}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold leading-[1.1] tracking-tight">
                <span className="block text-white">Your Perfect Smile</span>
                <span className="block mt-2 sm:mt-3 italic text-orange-400 drop-shadow-[0_2px_12px_rgba(0,0,0,0.35)]">
                  Starts Here.
                </span>
              </h1>

              <p className="text-lg text-brand-100/90 max-w-xl leading-relaxed">
                Experience world-class painless dentistry right in the heart of Lakeside, Pokhara. From routine checkups to advanced implants and orthodontics, our expert doctors provide gentle, state-of-the-art care.
              </p>

              <div className="flex flex-wrap gap-3 pt-1">
                <Button onClick={() => openBooking()} className="bg-accent-500 hover:bg-accent-600 text-white font-bold text-base px-8 py-3.5 rounded-xl shadow-lg shadow-accent-500/25">
                  <IconCalendar className="w-5 h-5" />
                  Book Your Checkup Online
                </Button>
                <a href={whatsappHref} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 bg-white/10 hover:bg-white/15 border border-white/25 text-white font-semibold px-6 py-3.5 rounded-xl transition">
                  <IconWhatsApp className="w-5 h-5 text-emerald-300" />
                  WhatsApp Chat
                </a>
              </div>

              <dl className="grid grid-cols-3 gap-6 pt-8 border-t border-white/15 max-w-lg">
                <div>
                  <dt className="font-display text-3xl font-semibold text-white">10k+</dt>
                  <dd className="text-xs text-brand-200 mt-1">Happy Patients</dd>
                </div>
                <div>
                  <dt className="font-display text-3xl font-semibold text-brand-200">{dentists.length}+</dt>
                  <dd className="text-xs text-brand-200 mt-1">Specialist Doctors</dd>
                </div>
                <div>
                  <dt className="font-display text-3xl font-semibold text-accent-400">100%</dt>
                  <dd className="text-xs text-brand-200 mt-1">Painless & Safe</dd>
                </div>
              </dl>
            </div>

            <div className="lg:col-span-5 relative animate-fade-up animate-delay-200">
              <div className="relative rounded-3xl overflow-hidden shadow-2xl ring-1 ring-white/20">
                <img src={websiteImages.heroAlt} alt="Dental treatment at Perfect Dental Care Center Pokhara" className="w-full aspect-[4/5] object-cover" />
                <div className="absolute top-6 right-6 bg-white/95 backdrop-blur rounded-xl px-4 py-3 shadow-lg flex items-center gap-3">
                  <div className="h-10 w-10 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-700 font-bold text-sm">✓</div>
                  <div>
                    <p className="text-[10px] font-semibold text-stone-500 uppercase tracking-wide">Hygiene Certified</p>
                    <p className="text-sm font-bold text-stone-900">ISO 9001 Standard</p>
                  </div>
                </div>
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-brand-950/95 to-transparent p-5 pt-16">
                  <p className="text-xs font-semibold text-brand-300 uppercase tracking-wider">Emergency Hotline</p>
                  <p className="font-display text-2xl font-semibold text-white mt-0.5">{settings.phone}</p>
                  <Badge color="emerald" className="mt-2 bg-emerald-500/20 text-emerald-200 ring-emerald-400/30">24/7 On Call</Badge>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature highlights — overlapping ribbon */}
      <section className="-mt-10 relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-3 gap-5">
          {featureHighlights.map((f, i) => {
            const Icon = featureIcons[i];
            return (
              <Card key={f.title} className={cn("p-6 bg-white shadow-xl hover:shadow-2xl transition border-t-4", f.accent)}>
                <div className={cn("h-12 w-12 rounded-xl flex items-center justify-center mb-4", f.iconBg)}>
                  <Icon className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-semibold text-stone-900">{f.title}</h3>
                <p className="text-sm text-stone-600 mt-2 leading-relaxed">{f.description}</p>
              </Card>
            );
          })}
        </div>
      </section>

      {/* About */}
      <section id="about" className="py-20 lg:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-14 items-center">
            <div className="space-y-6">
              <Badge color="sky">About Perfect Dental Care</Badge>
              <SectionTitle>Dedicated to Exceptional Oral Health in Pokhara</SectionTitle>
              <p className="text-stone-600 leading-relaxed text-base sm:text-lg">
                Perfect Dental Care Center Pokhara was established with a mission to bring world-class dental care to Western Nepal. Located conveniently near Lakeside, our state-of-the-art facility integrates advanced imaging, comfortable dental chairs, and premium imported dental materials.
              </p>
              <div className="grid sm:grid-cols-2 gap-4">
                {aboutFeatures.map((item) => (
                  <div key={item.title} className="flex items-start gap-3">
                    <span className="h-6 w-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center text-xs font-bold mt-0.5 shrink-0">✓</span>
                    <div>
                      <p className="font-semibold text-stone-900 text-sm">{item.title}</p>
                      <p className="text-xs text-stone-500 mt-0.5">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Button onClick={() => openBooking()} className="bg-brand-700 hover:bg-brand-800 text-white rounded-xl px-6">
                <IconCalendar className="w-4 h-4" />
                Book a Consultation
              </Button>
            </div>

            <div className="relative">
              <div className="rounded-2xl overflow-hidden shadow-2xl border border-stone-200 bg-white p-2">
                <img src={websiteImages.aboutCare} alt="Dental care specialist checking patient at Perfect Dental Pokhara" className="w-full h-[420px] object-cover rounded-xl" />
              </div>
              <img
                src={websiteImages.aboutClinic}
                alt="Clinic interior"
                className="absolute -bottom-6 -left-6 w-40 h-40 sm:w-48 sm:h-48 object-cover rounded-2xl shadow-xl border-4 border-white hidden sm:block"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Treatments */}
      <section id="services" className="py-20 lg:py-28 bg-white border-y border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12 space-y-3">
            <Badge color="emerald">Comprehensive Dental Services</Badge>
            <SectionTitle>Our Treatments & Standard Pricing</SectionTitle>
            <p className="text-stone-600 text-base">
              We maintain absolute transparency. Browse our professional dental services and standard clinic tariffs below.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-6">
              {categories.map((c) => (
                <button
                  key={c}
                  onClick={() => setActiveTab(c)}
                  className={cn(
                    "px-4 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition",
                    activeTab === c ? "bg-brand-700 text-white shadow-md" : "bg-stone-100 text-stone-600 hover:bg-stone-200"
                  )}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredTreatments.map((t: Treatment) => (
              <article key={t.id} className="group rounded-2xl border border-stone-200 bg-white overflow-hidden hover:shadow-xl hover:border-brand-200 transition duration-300 flex flex-col">
                <div className="relative h-36 overflow-hidden bg-stone-100">
                  <img
                    src={categoryImages[t.category] || websiteImages.technology}
                    alt={t.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-900/50 to-transparent" />
                  <Badge color="sky" className="absolute top-3 left-3 bg-white/95! text-brand-800! ring-0 shadow-sm">
                    {t.category}
                  </Badge>
                  <span className="absolute bottom-3 right-3 text-xs font-medium text-white/90 bg-black/30 backdrop-blur px-2 py-0.5 rounded-full">
                    {t.duration} mins
                  </span>
                </div>
                <div className="p-5 flex flex-col flex-1">
                  <h3 className="font-display text-lg font-semibold text-stone-900">{t.name}</h3>
                  <p className="text-sm text-stone-600 mt-2 leading-relaxed flex-1">{t.description}</p>
                  <div className="mt-5 pt-4 border-t border-stone-100 flex items-center justify-between gap-2">
                    <div>
                      <span className="text-[10px] uppercase tracking-wider text-stone-400 font-medium">Standard Fee</span>
                      <p className="text-xl font-bold text-brand-700">NPR {t.price.toLocaleString()}</p>
                    </div>
                    <Button size="sm" onClick={() => openBooking({ treatmentId: t.id })} className="bg-brand-700 hover:bg-brand-800 text-white shrink-0">
                      Book Slot
                    </Button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Payment methods */}
      <section className="py-14 bg-cream border-b border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-10 items-center">
            <div>
              <SectionLabel>Payments</SectionLabel>
              <SectionTitle>Flexible payment options</SectionTitle>
              <p className="text-stone-600 mt-3 leading-relaxed">
                Pay your way — we accept Nepal&apos;s leading digital wallets, cards, cash, and affiliated corporate insurance claims with clear receipts for every visit.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              {paymentMethods.map((p) => (
                <span key={p.name} className={cn("inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-white text-sm font-semibold shadow-sm", p.color)}>
                  {p.name}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Gallery */}
      <section id="gallery" className="py-20 lg:py-28 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <SectionLabel>Our Clinic</SectionLabel>
            <SectionTitle>A calm, modern space in Lakeside</SectionTitle>
            <p className="text-stone-600 mt-3">Take a look inside Perfect Dental Care Center — designed for comfort, hygiene, and precision.</p>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4">
            {galleryImages.map((g, i) => (
              <figure
                key={g.caption}
                className={cn(
                  "relative overflow-hidden rounded-2xl group",
                  i === 0 && "md:col-span-2 md:row-span-2",
                  i === 0 ? "aspect-square md:aspect-auto md:min-h-[340px]" : "aspect-[4/3]"
                )}
              >
                <img src={g.src} alt={g.alt} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" loading="lazy" />
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-stone-900/80 to-transparent p-4 pt-12">
                  <span className="text-sm font-semibold text-white">{g.caption}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Doctors */}
      <section id="doctors" className="py-20 lg:py-28 bg-cream">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <Badge color="sky">Our Experts</Badge>
            <SectionTitle>Meet Our Specialist Dentists</SectionTitle>
            <p className="text-stone-600">Friendly, experienced, and dedicated to delivering flawless dental treatments.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {dentists.map((d) => (
              <Card key={d.id} className="overflow-hidden bg-white hover:shadow-xl transition flex flex-col p-0">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={dentistPhotos[d.id] || websiteImages.aboutCare}
                    alt={d.name}
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-brand-900/90 via-brand-900/20 to-transparent" />
                  <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                    <Badge color="emerald" className="mb-2 bg-white/95! text-emerald-800! ring-0">{d.specialty}</Badge>
                    <h3 className="font-display text-2xl font-semibold">{d.name}</h3>
                    <p className="text-xs text-brand-100 mt-1 font-medium">{d.qualifications}</p>
                  </div>
                </div>
                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5 text-sm text-stone-600">
                    <div className="flex items-center gap-2">
                      <IconClock className="w-4 h-4 text-brand-600 shrink-0" />
                      <span><strong>Hours:</strong> {d.availability}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <IconPhone className="w-4 h-4 text-brand-600 shrink-0" />
                      <a href={`tel:${d.phone.replace(/[\s-]/g, "")}`} className="hover:text-brand-700">{d.phone}</a>
                    </div>
                    <p className="text-xs text-stone-400">{d.email}</p>
                  </div>
                  <Button
                    variant="outline"
                    className="w-full justify-center border-brand-300 text-brand-700 hover:bg-brand-50"
                    onClick={() => openBooking({ dentistId: d.id })}
                  >
                    Consult with {d.name.replace("Dr. ", "Dr.")}
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Reviews */}
      <section id="reviews" className="py-20 lg:py-28 bg-white border-t border-stone-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
            <Badge color="amber">Testimonials</Badge>
            <SectionTitle>Loved By Patients in Pokhara</SectionTitle>
            <p className="text-stone-600">See what our patients say about their smile transformations.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {patientReviews.map((r) => (
              <Card key={r.name} className="p-6 bg-cream/80 border-stone-200/80 flex flex-col">
                <div className="flex gap-1 mb-4 text-amber-500">
                  {[...Array(r.rating)].map((_, idx) => (
                    <IconStar key={idx} className="w-4 h-4 fill-amber-500" />
                  ))}
                </div>
                <p className="text-stone-700 text-sm leading-relaxed flex-1">&ldquo;{r.comment}&rdquo;</p>
                <footer className="mt-6 pt-4 border-t border-stone-200 flex items-center gap-3">
                  <img src={r.avatar} alt={r.name} className="h-11 w-11 rounded-full object-cover ring-2 ring-white shadow" />
                  <div className="flex-1 min-w-0">
                    <p className="font-bold text-stone-900 text-sm">{r.name}</p>
                    <p className="text-xs text-stone-500">Verified Patient · Pokhara</p>
                  </div>
                  <span className="text-xs text-stone-400 shrink-0">{r.date}</span>
                </footer>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="py-20 lg:py-28 bg-stone-100/80">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 space-y-3">
            <Badge color="slate">Got Questions?</Badge>
            <SectionTitle>Frequently Asked Questions</SectionTitle>
          </div>
          <div className="space-y-3">
            {faqItems.map((f, i) => {
              const open = faqOpen === i;
              return (
                <Card key={f.q} className="overflow-hidden">
                  <button onClick={() => setFaqOpen(open ? null : i)} className="w-full px-6 py-4 text-left font-semibold text-stone-900 flex justify-between items-center gap-4 hover:bg-stone-50/80 transition text-sm sm:text-base">
                    <span>{f.q}</span>
                    <span className={cn("text-lg font-mono text-brand-600 shrink-0", open && "rotate-45")}>+</span>
                  </button>
                  {open && (
                    <div className="px-6 pb-5 text-sm text-stone-600 leading-relaxed border-t border-stone-100 pt-3 bg-white/50">
                      {f.a}
                    </div>
                  )}
                </Card>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="relative py-20 overflow-hidden">
        <img src={websiteImages.ctaBg} alt="" className="absolute inset-0 w-full h-full object-cover" aria-hidden />
        <div className="absolute inset-0 bg-brand-900/88" />
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white relative space-y-6">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold tracking-tight">Ready For Your Perfect Smile?</h2>
          <p className="text-brand-100 max-w-2xl mx-auto text-base sm:text-lg">
            Book your appointment online in under 60 seconds or call our Pokhara receptionist desk instantly.
          </p>
          <div className="flex flex-wrap justify-center gap-4 pt-2">
            <Button onClick={() => openBooking()} className="bg-white text-brand-800 hover:bg-brand-50 font-bold text-base px-8 py-4 rounded-xl shadow-lg">
              <IconCalendar className="w-5 h-5 text-brand-700" />
              Book Appointment Now
            </Button>
            <a href={phoneHref} className="inline-flex items-center gap-2 bg-accent-500 hover:bg-accent-600 text-white font-bold px-8 py-4 rounded-xl shadow-lg transition">
              <IconPhone className="w-5 h-5" />
              Call {settings.phone}
            </a>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-stone-900 text-stone-400 py-12 text-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 md:grid-cols-4 gap-8 mb-8 pb-8 border-b border-stone-800">
          <div className="space-y-4 md:col-span-1">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-brand-600 text-white flex items-center justify-center">
                <IconTooth className="w-5 h-5" />
              </div>
              <span className="font-display text-lg font-semibold text-white">Perfect Dental</span>
            </div>
            <p className="text-xs text-stone-500 leading-relaxed">
              Leading dental healthcare provider in Pokhara, Nepal. Providing comprehensive family dentistry, cosmetic makeovers, and specialist surgeries.
            </p>
            <a href={`mailto:${settings.email}`} className="text-xs text-brand-400 hover:text-brand-300 block">{settings.email}</a>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-4">Quick Links</p>
            <ul className="space-y-2 text-xs">
              {navLinks.map((l) => (
                <li key={l.href}><a href={l.href} className="hover:text-white transition">{l.label}</a></li>
              ))}
              <li>
                <button onClick={() => setLookupModal(true)} className="hover:text-white transition text-brand-400 font-medium">
                  Patient Check-In Lookup
                </button>
              </li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-4">Clinic Hours</p>
            <ul className="space-y-2 text-xs text-stone-300">
              <li>Sun – Fri: 9:00 AM – 7:00 PM</li>
              <li>Saturday: Closed (Emergency on call)</li>
              <li className="text-emerald-400 pt-2 font-semibold">✓ 24/7 Emergency Hotline Active</li>
            </ul>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-white mb-4">Clinic Location</p>
            <p className="text-xs text-stone-300 leading-relaxed">{clinicExtras.fullAddress}</p>
            <a
              href={`https://maps.google.com/?q=${clinicExtras.mapsQuery}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 mt-3 text-xs text-brand-400 hover:text-brand-300 font-medium"
            >
              <IconMapPin className="w-3.5 h-3.5" />
              Open Google Maps
            </a>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-wrap items-center justify-between gap-4 text-xs">
          <p>© {new Date().getFullYear()} {settings.name}. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <button onClick={onSwitchToAdmin} className="text-brand-400 hover:underline font-semibold flex items-center gap-1">
              <IconDashboard className="w-3.5 h-3.5" />
              Staff & Clinic Admin Login
            </button>
            {onSwitchToSpecs && (
              <>
                <span className="text-stone-600">·</span>
                <button onClick={onSwitchToSpecs} className="text-stone-500 hover:text-stone-300">Option A Specs</button>
              </>
            )}
            <span className="text-stone-600 hidden sm:inline">·</span>
            <span className="hidden sm:inline">Privacy Policy</span>
            <span className="hidden sm:inline">Terms of Care</span>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      <Modal open={bookingModal} onClose={() => setBookingModal(false)} title="Online Appointment Booking" size="lg">
        {bookingSuccess ? (
          <div className="text-center py-8 space-y-4">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-2xl font-bold">✓</div>
            <h3 className="font-display text-2xl font-semibold text-stone-900">Appointment Confirmed!</h3>
            <p className="text-stone-600 max-w-md mx-auto text-sm">
              Thank you, <strong>{patientName}</strong>. Your appointment has been officially scheduled.
            </p>
            <Card className="p-4 bg-cream border-brand-200 max-w-sm mx-auto text-left space-y-2 text-sm">
              <div><span className="text-stone-500">Appointment Ref:</span> <span className="font-mono text-brand-700 font-medium">#{bookingSuccess.id}</span></div>
              <div><span className="text-stone-500">Date & Time:</span> {bookingSuccess.date} at {bookingSuccess.time}</div>
              <div><span className="text-stone-500">Clinic:</span> Lakeside Pokhara Center</div>
            </Card>
            <p className="text-xs text-stone-500">An SMS reminder with check-in instructions has been dispatched to {patientPhone}.</p>
            <Button onClick={() => setBookingModal(false)} className="px-8 bg-brand-700 text-white">Done</Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="flex items-center justify-center gap-2 border-b border-stone-100 pb-4 flex-wrap">
              <Badge color={step >= 1 ? "sky" : "slate"}>1. Treatment</Badge>
              <IconArrowRight className="w-3 h-3 text-stone-300" />
              <Badge color={step >= 2 ? "sky" : "slate"}>2. Doctor & Date</Badge>
              <IconArrowRight className="w-3 h-3 text-stone-300" />
              <Badge color={step >= 3 ? "sky" : "slate"}>3. Your Details</Badge>
            </div>

            {step === 1 && (
              <div className="space-y-4">
                <Label className="text-sm font-bold text-stone-800">Select Treatment / Service *</Label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-72 overflow-y-auto p-1">
                  {treatments.map((t) => {
                    const sel = selTreatment === t.id;
                    return (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => setSelTreatment(t.id)}
                        className={cn("p-3 rounded-xl border text-left cursor-pointer transition", sel ? "border-brand-500 bg-brand-50 ring-2 ring-brand-500/20" : "border-stone-200 hover:bg-stone-50 bg-white")}
                      >
                        <div className="font-semibold text-sm text-stone-900">{t.name}</div>
                        <p className="text-xs text-stone-500 mt-1">{t.category} • {t.duration} min</p>
                        <p className="text-sm font-bold text-brand-700 mt-2">NPR {t.price.toLocaleString()}</p>
                      </button>
                    );
                  })}
                </div>
                <div className="flex justify-end pt-4">
                  <Button onClick={() => setStep(2)} className="bg-brand-700 text-white">Next Step: Pick Doctor & Date ›</Button>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div>
                  <Label className="text-sm font-bold text-stone-800">Select Doctor / Specialist *</Label>
                  <Select value={selDentist} onChange={(e) => setSelDentist(e.target.value)} className="mt-1">
                    {dentists.map((d) => (
                      <option key={d.id} value={d.id}>{d.name} ({d.specialty}) — {d.availability}</option>
                    ))}
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-bold text-stone-800">Date *</Label>
                    <Input type="date" value={selDate} min={new Date().toISOString().slice(0, 10)} onChange={(e) => setSelDate(e.target.value)} />
                  </div>
                  <div>
                    <Label className="text-sm font-bold text-stone-800">Preferred Time Slot *</Label>
                    <Select value={selTime} onChange={(e) => setSelTime(e.target.value)}>
                      {["09:00", "10:00", "11:30", "13:00", "14:30", "16:00", "17:00"].map((t) => (
                        <option key={t} value={t}>{t}</option>
                      ))}
                    </Select>
                  </div>
                </div>
                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setStep(1)}>‹ Back</Button>
                  <Button onClick={() => setStep(3)} className="bg-brand-700 text-white">Next: Enter Your Info ›</Button>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <Label className="text-sm font-bold text-stone-800">Your Full Name *</Label>
                    <Input value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="e.g. Ramesh Shrestha" />
                  </div>
                  <div>
                    <Label className="text-sm font-bold text-stone-800">Mobile Phone *</Label>
                    <Input value={patientPhone} onChange={(e) => setPatientPhone(e.target.value)} placeholder="+977-98..." />
                  </div>
                  <div>
                    <Label className="text-sm font-bold text-stone-800">Gender</Label>
                    <Select value={patientGender} onChange={(e) => setPatientGender(e.target.value as "Male" | "Female" | "Other")}>
                      <option>Male</option><option>Female</option><option>Other</option>
                    </Select>
                  </div>
                  <div className="col-span-2">
                    <Label className="text-sm font-bold text-stone-800">Email Address (Optional)</Label>
                    <Input type="email" value={patientEmail} onChange={(e) => setPatientEmail(e.target.value)} placeholder="name@example.com" />
                  </div>
                  <div className="col-span-2">
                    <Label className="text-sm font-bold text-stone-800">Special Notes or Dental Complaint</Label>
                    <Textarea rows={2} value={patientNotes} onChange={(e) => setPatientNotes(e.target.value)} placeholder="Describe toothache location or specific requests..." />
                  </div>
                </div>
                <div className="p-3 bg-cream rounded-lg border border-stone-200 text-xs text-stone-600">
                  <span className="font-semibold text-stone-800 block mb-1">Booking Summary:</span>
                  {treatments.find((t) => t.id === selTreatment)?.name} with {dentists.find((d) => d.id === selDentist)?.name} on <strong>{selDate}</strong> at <strong>{selTime}</strong>.
                </div>
                <div className="flex justify-between pt-4">
                  <Button variant="outline" onClick={() => setStep(2)}>‹ Back</Button>
                  <Button onClick={handleBook} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-8">
                    Confirm & Schedule Appointment
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Lookup Modal */}
      <Modal open={lookupModal} onClose={() => setLookupModal(false)} title="Patient Check-In & Visit History" size="md">
        <div className="space-y-4">
          <p className="text-sm text-stone-600">
            Enter your registered mobile phone number to instantly view your upcoming appointments and outstanding clinic invoices.
          </p>
          <div className="flex gap-2">
            <Input value={lookupPhone} onChange={(e) => setLookupPhone(e.target.value)} placeholder="+977-98..." className="flex-1 font-mono" />
            <Button onClick={handleLookup} className="bg-brand-700 text-white shrink-0"><IconSearch className="w-4 h-4" /> Find</Button>
          </div>

          {lookupResult === "not_found" && (
            <div className="p-4 bg-rose-50 text-rose-800 text-sm rounded-lg border border-rose-200 text-center">
              No registered patient found with phone <strong>{lookupPhone}</strong>. Try checking your number or book a new appointment!
            </div>
          )}

          {lookupResult && lookupResult !== "not_found" && (
            <div className="space-y-4 pt-4 border-t border-stone-200">
              <div className="flex items-center justify-between p-3 bg-brand-50 rounded-lg">
                <div>
                  <div className="font-bold text-stone-900">{lookupResult.patient.name}</div>
                  <div className="text-xs text-stone-600">{lookupResult.patient.phone} • {lookupResult.patient.address}</div>
                </div>
                <Badge color="sky">Verified Patient</Badge>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Your Appointments ({lookupResult.appts.length})</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {lookupResult.appts.length === 0 ? (
                    <p className="text-xs text-stone-400">No appointments found.</p>
                  ) : (
                    lookupResult.appts.map((a) => {
                      const tObj = treatments.find((x) => x.id === a.treatmentId);
                      const dObj = dentists.find((x) => x.id === a.dentistId);
                      return (
                        <Card key={a.id} className="p-3 text-xs flex justify-between items-center shadow-none">
                          <div>
                            <div className="font-bold text-stone-900">{a.date} at {a.time}</div>
                            <div className="text-stone-600">{tObj?.name} • {dObj?.name}</div>
                          </div>
                          <Badge color={a.status === "Completed" ? "emerald" : a.status === "Scheduled" ? "sky" : "slate"}>{a.status}</Badge>
                        </Card>
                      );
                    })
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-stone-500 mb-2">Clinic Invoices ({lookupResult.bills.length})</h4>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {lookupResult.bills.length === 0 ? (
                    <p className="text-xs text-stone-400">No invoices found.</p>
                  ) : (
                    lookupResult.bills.map((b) => (
                      <Card key={b.id} className="p-3 text-xs flex justify-between items-center shadow-none">
                        <div>
                          <div className="font-mono text-stone-500">Invoice #{b.id}</div>
                          <div className="font-bold text-stone-900">Total: NPR {b.total.toLocaleString()}</div>
                        </div>
                        <Badge color={b.status === "Paid" ? "emerald" : b.status === "Partial" ? "amber" : "rose"}>
                          {b.status} (Paid: NPR {b.paid.toLocaleString()})
                        </Badge>
                      </Card>
                    ))
                  )}
                </div>
              </div>

              <div className="text-center pt-2">
                <Button variant="outline" size="sm" onClick={() => setLookupResult(null)}>Close Lookup</Button>
              </div>
            </div>
          )}
        </div>
      </Modal>
    </div>
  );
}
