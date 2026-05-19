export type Role = "super_admin" | "admin" | "receptionist" | "dentist";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
}

export type AppointmentStatus =
  | "Scheduled"
  | "Confirmed"
  | "In Progress"
  | "Completed"
  | "Cancelled"
  | "No-show";

export interface Appointment {
  id: string;
  patientId: string;
  dentistId: string;
  treatmentId: string;
  date: string; // ISO yyyy-mm-dd
  time: string; // HH:mm
  duration: number; // minutes
  status: AppointmentStatus;
  notes?: string;
  createdAt: string;
}

export interface Patient {
  id: string;
  name: string;
  dob: string;
  gender: "Male" | "Female" | "Other";
  phone: string;
  email?: string;
  address: string;
  emergencyContact?: string;
  bloodGroup?: string;
  allergies?: string;
  medicalHistory?: string;
  registeredAt: string;
  photo?: string;
}

export interface Dentist {
  id: string;
  name: string;
  specialty: string;
  qualifications: string;
  phone: string;
  email: string;
  availability: string; // e.g. "Mon-Fri 9-5"
  photo?: string;
}

export interface Treatment {
  id: string;
  name: string;
  category: string;
  description: string;
  duration: number; // minutes
  price: number; // NPR
}

export type InvoiceStatus = "Paid" | "Partial" | "Unpaid";
export type PaymentMethod = "Cash" | "Card" | "Digital Wallet" | "Insurance";

export interface Invoice {
  id: string;
  patientId: string;
  appointmentId?: string;
  items: { treatmentId: string; qty: number; price: number }[];
  total: number;
  paid: number;
  status: InvoiceStatus;
  method?: PaymentMethod;
  date: string;
  notes?: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: string;
  unit: string;
  stock: number;
  minStock: number;
  pricePerUnit: number;
  supplier?: string;
  updatedAt: string;
}

export interface AuditLog {
  id: string;
  user: string;
  action: string;
  entity: string;
  at: string;
}

export interface ClinicSettings {
  name: string;
  address: string;
  phone: string;
  email: string;
  hours: string;
  currency: string;
  language: "en" | "ne";
}
