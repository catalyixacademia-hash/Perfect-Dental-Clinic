import type {
  Appointment,
  AuditLog,
  ClinicSettings,
  Dentist,
  InventoryItem,
  Invoice,
  Patient,
  Treatment,
  User,
} from "../types";

const today = new Date();
const iso = (d: Date) => d.toISOString().slice(0, 10);
const addDays = (n: number) => {
  const d = new Date(today);
  d.setDate(d.getDate() + n);
  return iso(d);
};

export const seedUsers: User[] = [
  { id: "u1", name: "Dr. Rajan Sharma", email: "admin@perfectdental.np", role: "super_admin" },
  { id: "u2", name: "Sita Gurung", email: "reception@perfectdental.np", role: "receptionist" },
  { id: "u3", name: "Dr. Priya Thapa", email: "priya@perfectdental.np", role: "dentist" },
];

export const seedDentists: Dentist[] = [
  {
    id: "d1",
    name: "Dr. Rajan Sharma",
    specialty: "Orthodontist",
    qualifications: "BDS, MDS (Orthodontics)",
    phone: "+977-9846000001",
    email: "rajan@perfectdental.np",
    availability: "Sun-Fri 9:00-17:00",
  },
  {
    id: "d2",
    name: "Dr. Priya Thapa",
    specialty: "Endodontist",
    qualifications: "BDS, MDS (Endodontics)",
    phone: "+977-9846000002",
    email: "priya@perfectdental.np",
    availability: "Sun-Thu 10:00-18:00",
  },
  {
    id: "d3",
    name: "Dr. Bikash KC",
    specialty: "Oral Surgeon",
    qualifications: "BDS, MDS (Oral Surgery)",
    phone: "+977-9846000003",
    email: "bikash@perfectdental.np",
    availability: "Mon-Sat 11:00-19:00",
  },
];

export const seedTreatments: Treatment[] = [
  { id: "t1", name: "Dental Cleaning (Scaling)", category: "Preventive", description: "Professional cleaning & polishing", duration: 45, price: 2500 },
  { id: "t2", name: "Tooth Filling (Composite)", category: "Restorative", description: "White composite filling", duration: 30, price: 3500 },
  { id: "t3", name: "Root Canal Treatment", category: "Endodontics", description: "Single root RCT", duration: 90, price: 12000 },
  { id: "t4", name: "Tooth Extraction", category: "Surgery", description: "Simple extraction", duration: 30, price: 2000 },
  { id: "t5", name: "Dental Implant", category: "Implants", description: "Single implant w/ crown", duration: 120, price: 85000 },
  { id: "t6", name: "Braces Consultation", category: "Orthodontics", description: "Initial orthodontic assessment", duration: 30, price: 1500 },
  { id: "t7", name: "Teeth Whitening", category: "Cosmetic", description: "In-office whitening", duration: 60, price: 8000 },
  { id: "t8", name: "Ceramic Crown", category: "Prosthodontics", description: "Per unit crown", duration: 60, price: 15000 },
];

export const seedPatients: Patient[] = [
  {
    id: "p1", name: "Anil Shrestha", dob: "1990-04-12", gender: "Male",
    phone: "+977-9812345001", email: "anil@example.com", address: "Lakeside, Pokhara-6",
    emergencyContact: "+977-9812345099", bloodGroup: "O+", allergies: "None",
    medicalHistory: "Diabetes Type 2", registeredAt: "2024-08-12",
  },
  {
    id: "p2", name: "Sunita Adhikari", dob: "1985-11-22", gender: "Female",
    phone: "+977-9812345002", email: "sunita@example.com", address: "Mahendrapool, Pokhara-9",
    bloodGroup: "A+", allergies: "Penicillin", registeredAt: "2024-09-01",
  },
  {
    id: "p3", name: "Ram Bahadur Magar", dob: "1972-02-15", gender: "Male",
    phone: "+977-9812345003", address: "Bagar, Pokhara-3",
    bloodGroup: "B+", registeredAt: "2024-10-10",
  },
  {
    id: "p4", name: "Maya Tamang", dob: "2001-07-30", gender: "Female",
    phone: "+977-9812345004", email: "maya@example.com", address: "Chipledhunga, Pokhara-9",
    bloodGroup: "AB+", allergies: "Latex", registeredAt: "2024-11-04",
  },
  {
    id: "p5", name: "Krishna Gurung", dob: "1995-03-18", gender: "Male",
    phone: "+977-9812345005", address: "Lamachaur, Pokhara-16",
    bloodGroup: "O-", registeredAt: "2025-01-20",
  },
  {
    id: "p6", name: "Deepa Poudel", dob: "1988-09-09", gender: "Female",
    phone: "+977-9812345006", email: "deepa@example.com", address: "Prithvi Chowk, Pokhara-8",
    bloodGroup: "A-", registeredAt: "2025-02-14",
  },
];

export const seedAppointments: Appointment[] = [
  { id: "a1", patientId: "p1", dentistId: "d1", treatmentId: "t1", date: addDays(0), time: "10:00", duration: 45, status: "Confirmed", notes: "Routine cleaning", createdAt: addDays(-3) },
  { id: "a2", patientId: "p2", dentistId: "d2", treatmentId: "t3", date: addDays(0), time: "11:30", duration: 90, status: "In Progress", notes: "RCT session 1", createdAt: addDays(-5) },
  { id: "a3", patientId: "p3", dentistId: "d3", treatmentId: "t4", date: addDays(0), time: "14:00", duration: 30, status: "Scheduled", createdAt: addDays(-2) },
  { id: "a4", patientId: "p4", dentistId: "d1", treatmentId: "t6", date: addDays(1), time: "09:30", duration: 30, status: "Scheduled", createdAt: addDays(-1) },
  { id: "a5", patientId: "p5", dentistId: "d2", treatmentId: "t2", date: addDays(1), time: "15:00", duration: 30, status: "Confirmed", createdAt: addDays(-1) },
  { id: "a6", patientId: "p6", dentistId: "d3", treatmentId: "t7", date: addDays(2), time: "13:00", duration: 60, status: "Scheduled", createdAt: addDays(0) },
  { id: "a7", patientId: "p1", dentistId: "d1", treatmentId: "t8", date: addDays(3), time: "10:30", duration: 60, status: "Scheduled", createdAt: addDays(0) },
  { id: "a8", patientId: "p2", dentistId: "d2", treatmentId: "t3", date: addDays(5), time: "11:00", duration: 90, status: "Scheduled", notes: "RCT session 2", createdAt: addDays(0) },
  { id: "a9", patientId: "p3", dentistId: "d1", treatmentId: "t1", date: addDays(-2), time: "10:00", duration: 45, status: "Completed", createdAt: addDays(-10) },
  { id: "a10", patientId: "p4", dentistId: "d2", treatmentId: "t2", date: addDays(-4), time: "14:00", duration: 30, status: "Completed", createdAt: addDays(-12) },
  { id: "a11", patientId: "p5", dentistId: "d3", treatmentId: "t4", date: addDays(-7), time: "09:00", duration: 30, status: "No-show", createdAt: addDays(-15) },
  { id: "a12", patientId: "p6", dentistId: "d1", treatmentId: "t5", date: addDays(-1), time: "11:00", duration: 120, status: "Completed", createdAt: addDays(-20) },
];

export const seedInvoices: Invoice[] = [
  { id: "i1", patientId: "p3", appointmentId: "a9", items: [{ treatmentId: "t1", qty: 1, price: 2500 }], total: 2500, paid: 2500, status: "Paid", method: "Cash", date: addDays(-2) },
  { id: "i2", patientId: "p4", appointmentId: "a10", items: [{ treatmentId: "t2", qty: 1, price: 3500 }], total: 3500, paid: 3500, status: "Paid", method: "Digital Wallet", date: addDays(-4) },
  { id: "i3", patientId: "p6", appointmentId: "a12", items: [{ treatmentId: "t5", qty: 1, price: 85000 }], total: 85000, paid: 50000, status: "Partial", method: "Card", date: addDays(-1) },
  { id: "i4", patientId: "p1", items: [{ treatmentId: "t8", qty: 2, price: 15000 }], total: 30000, paid: 0, status: "Unpaid", date: addDays(-6) },
  { id: "i5", patientId: "p2", items: [{ treatmentId: "t3", qty: 1, price: 12000 }], total: 12000, paid: 6000, status: "Partial", method: "Cash", date: addDays(-3) },
];

export const seedInventory: InventoryItem[] = [
  { id: "v1", name: "Composite Resin (3M)", category: "Material", unit: "syringe", stock: 25, minStock: 10, pricePerUnit: 1800, supplier: "Dental Supplies Nepal", updatedAt: addDays(-5) },
  { id: "v2", name: "Latex Gloves (M)", category: "Consumable", unit: "box", stock: 8, minStock: 15, pricePerUnit: 850, supplier: "Medicare Co.", updatedAt: addDays(-2) },
  { id: "v3", name: "Disposable Masks", category: "Consumable", unit: "box", stock: 30, minStock: 10, pricePerUnit: 450, supplier: "Medicare Co.", updatedAt: addDays(-1) },
  { id: "v4", name: "Local Anesthetic (Lignocaine)", category: "Medicine", unit: "vial", stock: 40, minStock: 20, pricePerUnit: 320, supplier: "Pharma Nepal", updatedAt: addDays(-3) },
  { id: "v5", name: "Dental Burs Set", category: "Tool", unit: "set", stock: 5, minStock: 8, pricePerUnit: 4200, supplier: "Dental Supplies Nepal", updatedAt: addDays(-10) },
  { id: "v6", name: "X-Ray Films", category: "Imaging", unit: "pack", stock: 12, minStock: 5, pricePerUnit: 2200, supplier: "Imaging Plus", updatedAt: addDays(-7) },
];

export const seedAuditLogs: AuditLog[] = [
  { id: "al1", user: "Dr. Rajan Sharma", action: "Created appointment", entity: "Appointment #a1", at: addDays(-3) + "T09:14:00" },
  { id: "al2", user: "Sita Gurung", action: "Updated patient", entity: "Patient Anil Shrestha", at: addDays(-2) + "T11:22:00" },
  { id: "al3", user: "Sita Gurung", action: "Generated invoice", entity: "Invoice #i1", at: addDays(-2) + "T15:40:00" },
  { id: "al4", user: "Dr. Priya Thapa", action: "Completed treatment", entity: "Appointment #a10", at: addDays(-4) + "T15:00:00" },
];

export const seedSettings: ClinicSettings = {
  name: "Perfect Dental Care Center Pokhara",
  address: "Lakeside Road, Pokhara-6, Kaski, Nepal",
  phone: "+977-61-456789",
  email: "info@perfectdental.np",
  hours: "Sun-Fri: 9:00 AM – 7:00 PM | Sat: Closed",
  currency: "NPR",
  language: "en",
};
