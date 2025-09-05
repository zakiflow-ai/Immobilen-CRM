import React, { useMemo, useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, MessageCircle, Bot, ArrowRight, TrendingUp, Clock, DollarSign, Zap, CheckCircle2, PlusCircle, XCircle, Building2, FileText, Image as ImageIcon, PhoneCall, ShieldCheck, SendHorizonal, Flame } from "lucide-react";
import Image from "next/image";

// --- Tiny UI helpers (Tailwind-based) ---
const Card = ({ children, className = "" }) => (
  <div className={`rounded-2xl shadow-sm border border-gray-200 bg-white ${className}`}>{children}</div>
);
const CardHeader = ({ title, subtitle, icon }) => (
  <div className="flex items-center gap-3 p-4 border-b">
    {icon}
    <div>
      <h3 className="text-lg font-semibold leading-tight">{title}</h3>
      {subtitle && <p className="text-xs text-gray-500 mt-0.5">{subtitle}</p>}
    </div>
  </div>
);
const CardBody = ({ children, className = "" }) => (
  <div className={`p-4 ${className}`}>{children}</div>
);
const Stat = ({ label, value, foot }) => (
  <div className="flex-1 min-w-[160px]">
    <div className="text-sm text-gray-500">{label}</div>
    <div className="text-2xl font-semibold">{value}</div>
    {foot && <div className="text-xs text-gray-400 mt-0.5">{foot}</div>}
  </div>
);

const Tag = ({ children, tone = "default" }) => {
  const tones = {
    default: "bg-gray-100 text-gray-700 border-gray-200",
    hot: "bg-red-50 text-red-700 border-red-200",
    success: "bg-emerald-50 text-emerald-700 border-emerald-200",
    info: "bg-blue-50 text-blue-700 border-blue-200",
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-2.5 py-1 rounded-full border ${tones[tone]}`}>{children}</span>
  );
};

// --- Demo data & helpers ---
const placeholders = [
  {
    title: "Stylisches 2-Zimmer Loft in Schwabing",
    facts: {
      flaeche: 68,
      zimmer: 2,
      baujahr: 2016,
      preis: 639000,
      adresse: "Leopoldstraße 12, München",
    },
  },
  {
    title: "Familienfreundliches Reihenhaus mit Garten",
    facts: {
      flaeche: 128,
      zimmer: 5,
      baujahr: 2008,
      preis: 879000,
      adresse: "Kastanienweg 7, Stuttgart",
    },
  },
];

function formatCurrency(n) {
  try {
    return new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  } catch {
    return `${n} €`;
  }
}

// Generate an exposé text from facts
function generateExpose({ title, facts, zielgruppe = "Eigennutzer" }) {
  const { flaeche, zimmer, baujahr, preis, adresse } = facts;
  return (
    `# ${title}\n\n` +
    `**Adresse:** ${adresse}\n\n` +
    `**Kaufpreis:** ${formatCurrency(preis)}\n\n` +
    `**Wohnfläche:** ${flaeche} m² · **Zimmer:** ${zimmer} · **Baujahr:** ${baujahr}\n\n` +
    `## Highlights\n` +
    `- Lichtdurchflutete Räume & durchdachter Grundriss\n` +
    `- Hochwertige Materialien, energieeffiziente Ausstattung\n` +
    `- Smart-Home-Optionen & schnelles Internet\n` +
    `- Top-Lage mit sehr guter ÖPNV-Anbindung\n\n` +
    `## Beschreibung\n` +
    `Diese Immobilie vereint modernen Wohnkomfort mit einer attraktiven Lage. Auf ${flaeche} m² entstehen helle, ` +
    `funktionale Räume – ideal für ${zielgruppe}. Die Grundrisse sind offen gestaltet; große Fensterflächen schaffen ` +
    `eine freundliche Atmosphäre. Das Gebäude aus ${baujahr} überzeugt durch solide Bauqualität und zeitgemäße Technik.\n\n` +
    `## Energie & Technik\n` +
    `- Effiziente Heizung, gute Dämmung\n` +
    `- Glasfaser/Highspeed-Internet verfügbar\n\n` +
    `## Sonstiges\n` +
    `Besichtigungen erfolgen bequem per WhatsApp-Bot mit Terminbuchung. Exposés & Unterlagen werden automatisiert generiert.`
  );
}

// Simple WhatsApp chat simulator
const qaFlow = [
  { from: "bot", text: "👋 Hallo! Danke für Ihr Interesse. Für welches Projekt möchten Sie Informationen oder eine Besichtigung anfragen?" },
  { from: "user", text: "Loft in Schwabing" },
  { from: "bot", text: "Perfekt! Wie hoch ist Ihr Budget? (z.B. 600–700 Tsd.)" },
  { from: "user", text: "ca. 650 Tsd." },
  { from: "bot", text: "Sind Finanzierungs- oder Planungsunterlagen vorhanden?" },
  { from: "user", text: "Ja, Vorabzusage liegt vor." },
  { from: "bot", text: "Klasse. Wann passt eine Besichtigung oder ein Beratungstermin? (heute 17:30 oder morgen 10:00)" },
  { from: "user", text: "Heute 17:30" },
  { from: "bot", text: "✅ Termin ist reserviert. Ich übertrage Ihren Datensatz als *Heißer Lead* ins CRM und sende Ihnen die Unterlagen per Link." },
];

function ChatBubble({ who, text }) {
  const isBot = who === "bot";
  return (
    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className={`max-w-[85%] p-3 rounded-2xl text-sm leading-relaxed ${isBot ? "bg-emerald-50 border border-emerald-100 self-start" : "bg-gray-100 border border-gray-200 self-end"}`}>
      <div className="flex items-center gap-2 mb-1 text-xs text-gray-500">
        {isBot ? <Bot className="w-3.5 h-3.5"/> : <PhoneCall className="w-3.5 h-3.5"/>}
        <span>{isBot ? "Bot" : "Kunde/Partner"}</span>
      </div>
      <div className="text-gray-800 whitespace-pre-line">{text}</div>
    </motion.div>
  );
}

// Kanban-like CRM mini board
const STAGES = ["Neu", "Qualifiziert", "Heiß", "Termin", "Abschluss"];

export default function DemoZakiFlowAutomation() {
  const [active, setActive] = useState(0);
  const [autoPlay, setAutoPlay] = useState(false);
  const [leadsToday, setLeadsToday] = useState(37);
  const [bookings, setBookings] = useState(12);
  const [replyTime, setReplyTime] = useState(24); // Sekunden
  const [cpl, setCpl] = useState(9); // Cost per lead
  const [crmStage, setCrmStage] = useState(0);
  const [selObj, setSelObj] = useState(0);
  const obj = placeholders[selObj];

  // ROI calculator inputs
  const [adSpend, setAdSpend] = useState(1500);
  const [convRate, setConvRate] = useState(12); // % to booking
  const [closeRate, setCloseRate] = useState(28); // % to deal
  const [avgCommission, setAvgCommission] = useState(8500);
  const [timeSaved, setTimeSaved] = useState(18); // hours / week
  const [hourlyRate, setHourlyRate] = useState(65); // €/h

  const roi = useMemo(() => {
    const leads = Math.max(1, Math.round(adSpend / cpl));
    const bookingsCalc = Math.round(leads * (convRate / 100));
    const deals = Math.round(bookingsCalc * (closeRate / 100));
    const revenue = deals * avgCommission;
    const laborSavings = timeSaved * hourlyRate * 4; // per month
    const cost = adSpend + 690; // flat SaaS/service fee
    const profit = revenue + laborSavings - cost;
    const ratio = cost > 0 ? revenue / cost : 0;
    return { leads, bookingsCalc, deals, revenue, laborSavings, cost, profit, ratio };
  }, [adSpend, cpl, convRate, closeRate, avgCommission, timeSaved, hourlyRate]);

  useEffect(() => {
    if (!autoPlay) return;
    if (active >= qaFlow.length) return;
    const t = setTimeout(() => setActive((a) => a + 1), 900);
    return () => clearTimeout(t);
  }, [autoPlay, active]);

  useEffect(() => {
    if (active >= qaFlow.length) setCrmStage(2); // Heiß
    if (active >= qaFlow.length) setBookings((b) => b + 1);
  }, [active]);

  const expose = useMemo(() => generateExpose(obj), [obj]);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-slate-50 to-white text-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-6 md:py-10">
        {/* Header with Logo */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-3">
            <Image src="/1756590885853 - bearbeitet.png" alt="ZakiFlow Logo" width={120} height={120} className="w-16 h-16" />
            <div>
              <h1 className="text-2xl md:text-3xl font-bold tracking-tight">ZakiFlow – AI Automation Demo</h1>
              <p className="text-gray-600 mt-1">WhatsApp-Bot ➜ Vorqualifizierung ➜ Terminbuchung ➜ CRM ➜ Automatische Unterlagen (Text & Bilder)</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => { setActive(0); setAutoPlay(true); }} className="px-4 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700 shadow">
              Live-Durchlauf starten
            </button>
            <button onClick={() => { setAutoPlay(false); setActive(qaFlow.length);} } className="px-4 py-2 rounded-xl bg-gray-100 text-gray-800 hover:bg-gray-200 border">
              Direkt zum Ergebnis
            </button>
          </div>
        </div>

        {/* KPI Bar */}
        <Card className="mb-6">
          <CardBody>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <Stat label="Leads heute" value={<span className="flex items-center gap-2"><PlusCircle className="w-5 h-5"/>{leadsToday}</span>} foot="aus Formularen & Ads"/>
              <Stat label="Terminbuchungen" value={<span className="flex items-center gap-2"><Calendar className="w-5 h-5"/>{bookings}</span>} foot="automatisiert per Bot"/>
              <Stat label="Ø Antwortzeit" value={<span className="flex items-center gap-2"><Clock className="w-5 h-5"/>{replyTime}s</span>} foot="WhatsApp Reaktionszeit"/>
              <Stat label="CPL" value={<span className="flex items-center gap-2"><DollarSign className="w-5 h-5"/>{formatCurrency(cpl)}</span>} foot="Kosten pro Lead"/>
              <Stat label="ROI-Faktor" value={<span className="flex items-center gap-2"><TrendingUp className="w-5 h-5"/>{roi.ratio.toFixed(1)}×</span>} foot="ohne Personalmehrkosten"/>
            </div>
          </CardBody>
        </Card>

        {/* Rest bleibt gleich (Flow Map, WhatsApp, CRM, Exposé, ROI, CTA) ... */}

      </div>
    </div>
  );
}
