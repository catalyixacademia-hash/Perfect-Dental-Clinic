import { useState } from "react";
import { Badge, Button, Card } from "../components/UI";
import { IconBox, IconChart, IconCheck, IconFile, IconSettings, IconShield, IconTooth, IconUsers } from "../components/Icon";

export default function Specs({ onLaunchDemo }: { onLaunchDemo: (mode: "admin" | "website") => void }) {
  const [activeTab, setActiveTab] = useState<"prd" | "schema" | "stories" | "api">("prd");
  const [selectedTable, setSelectedTable] = useState<string>("patients");
  const [selectedApi, setSelectedApi] = useState<string>("get_appointments");

  const tables: Record<string, { name: string; desc: string; columns: { name: string; type: string; pk?: boolean; fk?: string; req?: boolean; desc: string }[] }> = {
    users: {
      name: "users (Staff & Admins)",
      desc: "Stores authenticated clinic staff, managers, receptionists, and dentists.",
      columns: [
        { name: "id", type: "uuid", pk: true, req: true, desc: "Unique user identifier (Supabase Auth ID)" },
        { name: "name", type: "varchar(255)", req: true, desc: "Full legal name of the staff member" },
        { name: "email", type: "varchar(255)", req: true, desc: "Unique login email address" },
        { name: "role", type: "enum", req: true, desc: "'super_admin' | 'admin' | 'receptionist' | 'dentist'" },
        { name: "avatar_url", type: "text", desc: "Profile image URL" },
        { name: "created_at", type: "timestamptz", req: true, desc: "Account creation timestamp" },
      ],
    },
    patients: {
      name: "patients (Master Records)",
      desc: "Comprehensive patient demographics, medical history, and contact details.",
      columns: [
        { name: "id", type: "uuid", pk: true, req: true, desc: "Unique patient identifier" },
        { name: "name", type: "varchar(255)", req: true, desc: "Full legal name of patient" },
        { name: "dob", type: "date", req: true, desc: "Date of birth for age calculation" },
        { name: "gender", type: "varchar(50)", req: true, desc: "'Male' | 'Female' | 'Other'" },
        { name: "phone", type: "varchar(50)", req: true, desc: "Primary mobile phone (used for login/lookup)" },
        { name: "email", type: "varchar(255)", desc: "Optional patient email address" },
        { name: "address", type: "text", req: true, desc: "Physical residential address" },
        { name: "emergency_contact", type: "varchar(50)", desc: "Emergency contact number" },
        { name: "blood_group", type: "varchar(10)", desc: "Patient blood group" },
        { name: "allergies", type: "text", desc: "Known drug or material allergies (e.g. Latex, Penicillin)" },
        { name: "medical_history", type: "text", desc: "Chronic conditions (e.g. Diabetes, Hypertension)" },
        { name: "registered_at", type: "date", req: true, desc: "Registration date" },
      ],
    },
    appointments: {
      name: "appointments (Scheduling)",
      desc: "Clinical schedule records linking patients, dentists, and treatments.",
      columns: [
        { name: "id", type: "uuid", pk: true, req: true, desc: "Unique appointment ID" },
        { name: "patient_id", type: "uuid", fk: "patients(id)", req: true, desc: "Reference to patient" },
        { name: "dentist_id", type: "uuid", fk: "users(id)", req: true, desc: "Reference to assigned dentist" },
        { name: "treatment_id", type: "uuid", fk: "treatments(id)", req: true, desc: "Reference to service catalog" },
        { name: "date", type: "date", req: true, desc: "Scheduled date (YYYY-MM-DD)" },
        { name: "time", type: "time", req: true, desc: "Scheduled slot (HH:MM)" },
        { name: "duration", type: "int", req: true, desc: "Duration in minutes" },
        { name: "status", type: "enum", req: true, desc: "'Scheduled' | 'Confirmed' | 'In Progress' | 'Completed' | 'Cancelled' | 'No-show'" },
        { name: "notes", type: "text", desc: "Clinical or receptionist notes" },
        { name: "created_at", type: "timestamptz", req: true, desc: "Creation timestamp" },
      ],
    },
    treatments: {
      name: "treatments (Service Catalog)",
      desc: "Standard master catalog of clinic services, durations, and tariffs.",
      columns: [
        { name: "id", type: "uuid", pk: true, req: true, desc: "Unique treatment ID" },
        { name: "name", type: "varchar(255)", req: true, desc: "Service name (e.g. Scaling, Root Canal)" },
        { name: "category", type: "varchar(100)", req: true, desc: "'Preventive' | 'Restorative' | 'Endodontics' | 'Surgery' | 'Orthodontics' | 'Implants'" },
        { name: "description", type: "text", desc: "Detailed procedural description" },
        { name: "duration_mins", type: "int", req: true, desc: "Default minutes needed" },
        { name: "price_npr", type: "numeric(10,2)", req: true, desc: "Standard tariff in Nepalese Rupees (NPR)" },
      ],
    },
    invoices: {
      name: "invoices (Billing & Financials)",
      desc: "Financial billing records and payment logs.",
      columns: [
        { name: "id", type: "uuid", pk: true, req: true, desc: "Unique invoice number" },
        { name: "patient_id", type: "uuid", fk: "patients(id)", req: true, desc: "Billed patient" },
        { name: "appointment_id", type: "uuid", fk: "appointments(id)", desc: "Linked clinical visit" },
        { name: "items_json", type: "jsonb", req: true, desc: "Array of { treatmentId, qty, unitPrice, total }" },
        { name: "total_amount", type: "numeric(10,2)", req: true, desc: "Total invoice value in NPR" },
        { name: "amount_paid", type: "numeric(10,2)", req: true, desc: "Collected amount in NPR" },
        { name: "payment_status", type: "enum", req: true, desc: "'Paid' | 'Partial' | 'Unpaid'" },
        { name: "payment_method", type: "enum", desc: "'Cash' | 'Card' | 'Digital Wallet' | 'Insurance'" },
        { name: "invoice_date", type: "date", req: true, desc: "Date of billing" },
      ],
    },
    inventory: {
      name: "inventory (Supplies & Stock)",
      desc: "Dental consumables, tools, and material stock management.",
      columns: [
        { name: "id", type: "uuid", pk: true, req: true, desc: "Unique item ID" },
        { name: "item_name", type: "varchar(255)", req: true, desc: "Name of item (e.g. Composite Resin 3M)" },
        { name: "category", type: "varchar(100)", req: true, desc: "'Consumable' | 'Material' | 'Tool' | 'Medicine' | 'Imaging'" },
        { name: "unit", type: "varchar(50)", req: true, desc: "Unit of measurement (e.g. box, vial, syringe)" },
        { name: "stock_quantity", type: "int", req: true, desc: "Current stock level" },
        { name: "minimum_stock", type: "int", req: true, desc: "Low-stock alert threshold" },
        { name: "unit_cost", type: "numeric(10,2)", req: true, desc: "Cost per unit in NPR" },
        { name: "supplier_info", type: "varchar(255)", desc: "Vendor contact and name" },
        { name: "last_updated", type: "timestamptz", req: true, desc: "Timestamp of last stock audit" },
      ],
    },
  };

  const apis: Record<string, { method: string; path: string; title: string; desc: string; params: string; response: string }> = {
    get_appointments: {
      method: "GET",
      path: "/api/v1/appointments",
      title: "List Clinic Appointments",
      desc: "Fetches scheduled appointments with optional filtering by date range, dentist ID, or status.",
      params: `?date=2026-03-30&status=Confirmed&dentist_id=uuid`,
      response: `{\n  "status": "success",\n  "count": 1,\n  "data": [\n    {\n      "id": "a1",\n      "patient_name": "Anil Shrestha",\n      "dentist_name": "Dr. Rajan Sharma",\n      "date": "2026-03-30",\n      "time": "10:00",\n      "duration": 45,\n      "status": "Confirmed",\n      "treatment": "Dental Cleaning (Scaling)"\n    }\n  ]\n}`,
    },
    post_appointment: {
      method: "POST",
      path: "/api/v1/appointments",
      title: "Create / Book Appointment",
      desc: "Creates a new appointment slot from either the patient web booking portal or receptionist desk.",
      params: `{\n  "patient_id": "p1",\n  "dentist_id": "d1",\n  "treatment_id": "t1",\n  "date": "2026-03-31",\n  "time": "14:00",\n  "notes": "Patient requested evening slot"\n}`,
      response: `{\n  "status": "created",\n  "appointment_id": "a_new_uuid",\n  "message": "Appointment successfully scheduled."\n}`,
    },
    get_patients: {
      method: "GET",
      path: "/api/v1/patients/lookup",
      title: "Patient Check-In & History Lookup",
      desc: "Secure lookup endpoint for patients or receptionists using registered phone number.",
      params: `?phone=%2B977-9812345001`,
      response: `{\n  "status": "success",\n  "patient": {\n    "id": "p1",\n    "name": "Anil Shrestha",\n    "gender": "Male",\n    "blood_group": "O+",\n    "allergies": "None"\n  },\n  "visit_count": 2,\n  "outstanding_balance": 0\n}`,
    },
    post_invoice: {
      method: "POST",
      path: "/api/v1/billing/invoice",
      title: "Generate Invoice & Record Payment",
      desc: "Generates clinical invoice, records partial or full payment, and logs the transaction.",
      params: `{\n  "patient_id": "p3",\n  "appointment_id": "a9",\n  "items": [\n    { "treatment_id": "t1", "qty": 1, "price": 2500 }\n  ],\n  "paid": 2500,\n  "method": "Cash"\n}`,
      response: `{\n  "status": "success",\n  "invoice_id": "i1",\n  "total": 2500,\n  "status": "Paid",\n  "receipt_url": "/receipts/i1.pdf"\n}`,
    },
  };

  const stories = [
    {
      role: "Receptionist",
      goal: "manage patient walk-ins and phone bookings rapidly",
      benefit: "reduce waiting room congestion and scheduling conflicts",
      ac: [
        "Can view an interactive calendar (daily/weekly/monthly) with color-coded appointment statuses.",
        "Can register new walk-in patients in under 60 seconds with emergency contact and medical alert fields.",
        "Can update appointment status from 'Scheduled' to 'Confirmed', 'In Progress', or 'Completed' with a single dropdown click.",
        "Can record cash or digital wallet payments and print receipts instantly.",
      ],
    },
    {
      role: "Dentist / Specialist",
      goal: "access patient medical histories and treatment charting before procedures",
      benefit: "ensure clinical safety and deliver tailored dental care",
      ac: [
        "Can view a detailed patient timeline including past X-rays, RCT notes, and known allergies (e.g. Penicillin, Latex).",
        "Can view their daily schedule sorted chronologically.",
        "Can track personal monthly performance metrics (appointments completed & revenue generated).",
      ],
    },
    {
      role: "Super Admin / Clinic Manager",
      goal: "monitor financial health, inventory levels, and staff utilization",
      benefit: "prevent stock-outs and maximize clinic profitability",
      ac: [
        "Has access to full financial analytics, revenue trends, and no-show rate tracking.",
        "Receives automated low-stock alerts when materials like Composite Resin or Latex Gloves fall below threshold.",
        "Can audit system logs to see which staff member performed specific actions (e.g., generated invoice or deleted patient).",
      ],
    },
    {
      role: "Patient / Customer",
      goal: "book appointments online and look up personal visit records",
      benefit: "save time calling the clinic and stay informed about dental health",
      ac: [
        "Can browse available treatments and transparent standard pricing in NPR.",
        "Can select preferred specialist doctor and time slot.",
        "Can enter phone number to instantly check upcoming appointments and outstanding invoice balances.",
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-sky-500 selection:text-white">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/90 backdrop-blur sticky top-0 z-40 px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-sky-400 to-emerald-500 text-slate-900 flex items-center justify-center font-bold text-lg shadow-md">
            <IconTooth className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white flex items-center gap-2">
              Perfect Dental Care <Badge color="sky" className="text-[10px] uppercase font-mono">Option A Deliverable</Badge>
            </h1>
            <p className="text-xs text-slate-400">PRD Refinement, Database Schema (ERD), User Stories & API Docs</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            onClick={() => onLaunchDemo("website")}
            className="bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 text-white font-semibold text-xs px-4 py-2"
          >
            Launch Public Website Demo 🌐
          </Button>
          <Button
            onClick={() => onLaunchDemo("admin")}
            className="bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-semibold text-xs px-4 py-2"
          >
            Launch Admin Panel Demo 🔑
          </Button>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Intro Hero */}
        <div className="bg-gradient-to-r from-slate-800 via-sky-950 to-slate-800 border border-slate-700/80 rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none hidden md:block">
            <IconFile className="w-64 h-64 text-sky-400" />
          </div>
          <div className="max-w-3xl space-y-4 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 border border-sky-500/30 text-xs font-semibold uppercase tracking-wider">
              <IconCheck className="w-3.5 h-3.5 text-sky-400" /> Phase 1 Architecture & PRD Scope
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Option A: System Architecture & Detailed Specification
            </h2>
            <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
              You requested to focus on <strong>Option A</strong> (PRD refinement, specific tech stack architecture, separate user stories, database schema ERD, and API OpenAPI endpoints). This interactive portal provides the complete blueprint for Perfect Dental Care Center Pokhara, seamlessly linked to the live interactive demonstration prototypes.
            </p>
            <div className="flex flex-wrap gap-2 pt-2 text-xs">
              <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">Tech Stack: React 19 + TypeScript + Tailwind CSS 4</span>
              <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">Backend: Supabase / PostgreSQL Ready</span>
              <span className="px-2.5 py-1 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono">Auth: RBAC (Super Admin, Dentist, Receptionist)</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex border-b border-slate-800 overflow-x-auto">
          {[
            { id: "prd", label: "1. PRD & Scope Refinement", icon: IconFile },
            { id: "schema", label: "2. Database Schema (ERD)", icon: IconBox },
            { id: "stories", label: "3. User Stories (RBAC)", icon: IconUsers },
            { id: "api", label: "4. REST API Endpoints", icon: IconChart },
          ].map((t) => {
            const active = activeTab === t.id;
            const Icon = t.icon;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center gap-2.5 px-6 py-3.5 border-b-2 font-bold text-sm whitespace-nowrap transition ${
                  active ? "border-sky-400 text-sky-400 bg-slate-800/60" : "border-transparent text-slate-400 hover:text-slate-200 hover:bg-slate-800/30"
                }`}
              >
                <Icon className="w-4 h-4" /> {t.label}
              </button>
            );
          })}
        </div>

        {/* 1. PRD Content */}
        {activeTab === "prd" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-slate-800/80 border-slate-700 p-6 space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <IconShield className="w-5 h-5 text-sky-400" /> Executive Summary & Core Goals
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">
                  Perfect Dental Care Center Pokhara requires a highly secure, centralized web application to transition from manual paperwork to fully digital operations. The system must support role-based access control, HIPAA-grade patient record confidentiality, automated inventory tracking for dental materials, and robust financial reporting.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/80">
                    <div className="font-bold text-sky-400 text-base">Phase 1 Focus</div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">Secure Auth, Patient Master Records, Appointment Scheduling Calendar, and Billing Invoicing with Receipt generation.</p>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-700/80">
                    <div className="font-bold text-emerald-400 text-base">Phase 2 Scope</div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">Interactive Visual Tooth Charting, WhatsApp Business API reminders, and automated insurance claims tracking.</p>
                  </div>
                </div>
              </Card>

              <Card className="bg-slate-800/80 border-slate-700 p-6 space-y-4">
                <h3 className="text-xl font-bold text-white flex items-center gap-2">
                  <IconSettings className="w-5 h-5 text-sky-400" /> Non-Functional Specifications
                </h3>
                <ul className="space-y-3 text-sm text-slate-300">
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <div><strong>Authentication & Security:</strong> JWT session tokens, bcrypt hashed passwords, role-based PostgreSQL row-level security (RLS), and tamper-proof immutable audit logs for all data modifications.</div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <div><strong>Performance Benchmarks:</strong> Sub-200ms API response time, optimistic UI state updates for appointment drag-and-drop, and offline-first PWA readiness.</div>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <div><strong>Localization:</strong> Full dual-language support for English and Nepali (नेपाली), with currency formatted strictly in Nepalese Rupees (NPR).</div>
                  </li>
                </ul>
              </Card>
            </div>

            <div className="space-y-6">
              <Card className="bg-slate-800/80 border-slate-700 p-6 space-y-4">
                <h3 className="font-bold text-white text-base flex items-center gap-2">
                  <IconUsers className="w-5 h-5 text-sky-400" /> Role-Based Access Control Matrix
                </h3>
                <div className="space-y-3 text-xs">
                  <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700">
                    <div className="font-bold text-violet-400 flex items-center justify-between">
                      <span>Super Admin</span> <Badge color="violet">Full Access</Badge>
                    </div>
                    <p className="text-slate-400 mt-1">Has unrestricted access to system configurations, financial reports, user management, and audit logs.</p>
                  </div>
                  <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700">
                    <div className="font-bold text-emerald-400 flex items-center justify-between">
                      <span>Admin / Manager</span> <Badge color="emerald">Staff & Finance</Badge>
                    </div>
                    <p className="text-slate-400 mt-1">Manages inventory reorders, staff shifts, dentist schedules, and daily revenue reports.</p>
                  </div>
                  <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700">
                    <div className="font-bold text-sky-400 flex items-center justify-between">
                      <span>Receptionist</span> <Badge color="sky">Front Desk</Badge>
                    </div>
                    <p className="text-slate-400 mt-1">Handles appointments, walk-in registration, invoice creation, and partial/full payment collection.</p>
                  </div>
                  <div className="p-3 bg-slate-900/80 rounded-lg border border-slate-700">
                    <div className="font-bold text-amber-400 flex items-center justify-between">
                      <span>Dentist / Doctor</span> <Badge color="amber">Clinical Care</Badge>
                    </div>
                    <p className="text-slate-400 mt-1">Read/write access to patient medical histories, clinical treatment notes, and personal appointment schedules.</p>
                  </div>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* 2. Database Schema (ERD) */}
        {activeTab === "schema" && (
          <div className="space-y-6">
            <div className="flex flex-wrap gap-2">
              {Object.keys(tables).map((tKey) => (
                <button
                  key={tKey}
                  onClick={() => setSelectedTable(tKey)}
                  className={`px-4 py-2.5 rounded-xl font-mono text-xs font-bold transition flex items-center gap-2 ${
                    selectedTable === tKey
                      ? "bg-sky-500 text-slate-900 shadow-lg shadow-sky-500/20"
                      : "bg-slate-800 text-slate-300 hover:bg-slate-700 border border-slate-700"
                  }`}
                >
                  <IconBox className="w-4 h-4" /> {tables[tKey].name}
                </button>
              ))}
            </div>

            <Card className="bg-slate-800/80 border-slate-700 p-6 space-y-6">
              <div className="border-b border-slate-700 pb-4">
                <h3 className="text-xl font-bold text-white font-mono flex items-center gap-2.5">
                  <IconTooth className="w-6 h-6 text-sky-400" /> {tables[selectedTable].name}
                </h3>
                <p className="text-sm text-slate-300 mt-1">{tables[selectedTable].desc}</p>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="text-xs uppercase font-mono text-slate-400 bg-slate-900/80 border-b border-slate-700">
                    <tr>
                      <th className="px-4 py-3">Column Name</th>
                      <th className="px-4 py-3">Data Type</th>
                      <th className="px-4 py-3">Attributes</th>
                      <th className="px-4 py-3">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700 font-mono text-xs">
                    {tables[selectedTable].columns.map((col) => (
                      <tr key={col.name} className="hover:bg-slate-750/50">
                        <td className="px-4 py-3.5 font-bold text-sky-300">{col.name}</td>
                        <td className="px-4 py-3.5 text-emerald-400">{col.type}</td>
                        <td className="px-4 py-3.5">
                          <div className="flex flex-wrap gap-1">
                            {col.pk && <Badge color="violet" className="text-[10px] uppercase font-mono">PRIMARY KEY</Badge>}
                            {col.fk && <Badge color="amber" className="text-[10px] font-mono">FK: {col.fk}</Badge>}
                            {col.req ? <Badge color="sky" className="text-[10px]">NOT NULL</Badge> : <Badge color="slate" className="text-[10px]">NULLABLE</Badge>}
                          </div>
                        </td>
                        <td className="px-4 py-3.5 text-slate-300 font-sans">{col.desc}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="p-4 bg-slate-900/60 rounded-xl border border-slate-700/80 text-xs text-slate-400 flex items-center justify-between">
                <div>💡 <strong>Foreign Key Relationship:</strong> All IDs use RFC 4122 standard UUIDs to ensure secure distributed ID generation and horizontal scalability.</div>
                <Badge color="emerald">PostgreSQL / Supabase Schema Validated</Badge>
              </div>
            </Card>
          </div>
        )}

        {/* 3. User Stories */}
        {activeTab === "stories" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {stories.map((s, idx) => (
              <Card key={idx} className="bg-slate-800/80 border-slate-700 p-6 flex flex-col justify-between hover:border-sky-500/50 transition">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Badge color={s.role === "Super Admin / Clinic Manager" ? "violet" : s.role === "Dentist / Specialist" ? "amber" : "sky"} className="text-xs font-bold py-1 px-3">
                      {s.role}
                    </Badge>
                    <span className="text-xs text-slate-400 font-mono">Story #{idx + 1}</span>
                  </div>

                  <div className="text-lg text-white font-semibold leading-snug">
                    "As a <span className="text-sky-300">{s.role}</span>, I want to <span className="text-emerald-300">{s.goal}</span> so that I can <span className="text-amber-300">{s.benefit}</span>."
                  </div>

                  <div className="space-y-2 pt-2 border-t border-slate-700/80">
                    <div className="text-xs font-bold text-slate-400 uppercase tracking-wider">Acceptance Criteria:</div>
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {s.ac.map((item, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-sky-400 mt-0.5 font-bold">✓</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-700 flex justify-end">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => onLaunchDemo(s.role === "Patient / Customer" ? "website" : "admin")}
                    className="border-slate-600 text-slate-300 hover:text-white hover:bg-slate-700"
                  >
                    Test {s.role.split(" ")[0]} Flow ›
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* 4. API Endpoints */}
        {activeTab === "api" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="space-y-2">
              <div className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">REST Endpoints Catalog</div>
              {Object.keys(apis).map((apiKey) => {
                const api = apis[apiKey];
                const isGet = api.method === "GET";
                return (
                  <button
                    key={apiKey}
                    onClick={() => setSelectedApi(apiKey)}
                    className={`w-full p-3.5 rounded-xl border text-left transition flex items-center justify-between ${
                      selectedApi === apiKey
                        ? "border-sky-500 bg-slate-800 text-white shadow-lg"
                        : "border-slate-750 bg-slate-850 hover:bg-slate-800 text-slate-300"
                    }`}
                  >
                    <div>
                      <div className="font-bold text-sm">{api.title}</div>
                      <div className="text-xs font-mono text-slate-400 mt-1">{api.path}</div>
                    </div>
                    <span className={`px-2 py-1 rounded font-mono text-[10px] font-bold ${isGet ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30" : "bg-sky-500/20 text-sky-400 border border-sky-500/30"}`}>
                      {api.method}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="lg:col-span-2 space-y-6">
              <Card className="bg-slate-800/90 border-slate-700 p-6 space-y-6 font-mono text-sm">
                <div className="flex items-center justify-between border-b border-slate-700 pb-4">
                  <div>
                    <span className={`px-2.5 py-1 rounded font-bold text-xs mr-3 ${apis[selectedApi].method === "GET" ? "bg-emerald-500 text-slate-900" : "bg-sky-500 text-slate-900"}`}>
                      {apis[selectedApi].method}
                    </span>
                    <span className="text-white font-bold text-base">{apis[selectedApi].path}</span>
                  </div>
                  <Badge color="emerald">200 OK</Badge>
                </div>

                <div className="space-y-2 font-sans">
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Description:</div>
                  <p className="text-sm text-slate-300">{apis[selectedApi].desc}</p>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-sky-400 uppercase tracking-wider">Request Parameters / Payload:</div>
                  <pre className="p-4 bg-slate-950 rounded-xl border border-slate-700/80 text-emerald-300 font-mono text-xs overflow-x-auto">
                    {apis[selectedApi].params}
                  </pre>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-bold text-emerald-400 uppercase tracking-wider">Mock JSON Response:</div>
                  <pre className="p-4 bg-slate-950 rounded-xl border border-slate-700/80 text-sky-300 font-mono text-xs overflow-x-auto">
                    {apis[selectedApi].response}
                  </pre>
                </div>
              </Card>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-slate-800 mt-16 py-8 px-6 text-center text-xs text-slate-500 space-y-2">
        <p>Perfect Dental Care Center Pokhara — Option A Comprehensive Specification Hub.</p>
        <div className="flex items-center justify-center gap-4">
          <button onClick={() => onLaunchDemo("website")} className="hover:text-sky-400 transition font-medium">Customer Web Portal</button>
          <span>•</span>
          <button onClick={() => onLaunchDemo("admin")} className="hover:text-sky-400 transition font-medium">Clinic Staff Portal</button>
        </div>
      </footer>
    </div>
  );
}
