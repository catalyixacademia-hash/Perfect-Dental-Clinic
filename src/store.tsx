import React, { createContext, useContext, useEffect, useState } from "react";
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
} from "./types";
import {
  seedAppointments,
  seedAuditLogs,
  seedDentists,
  seedInventory,
  seedInvoices,
  seedPatients,
  seedSettings,
  seedTreatments,
  seedUsers,
} from "./data/seed";

const KEY = "pdc_admin_state_v1";

interface State {
  currentUser: User;
  users: User[];
  patients: Patient[];
  dentists: Dentist[];
  treatments: Treatment[];
  appointments: Appointment[];
  invoices: Invoice[];
  inventory: InventoryItem[];
  auditLogs: AuditLog[];
  settings: ClinicSettings;
}

const initial: State = {
  currentUser: seedUsers[0],
  users: seedUsers,
  patients: seedPatients,
  dentists: seedDentists,
  treatments: seedTreatments,
  appointments: seedAppointments,
  invoices: seedInvoices,
  inventory: seedInventory,
  auditLogs: seedAuditLogs,
  settings: seedSettings,
};

interface Ctx extends State {
  setState: React.Dispatch<React.SetStateAction<State>>;
  log: (action: string, entity: string) => void;
  reset: () => void;
}

const StoreContext = createContext<Ctx | null>(null);

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return initial;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<State>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(state));
    } catch {}
  }, [state]);

  const log = (action: string, entity: string) => {
    setState((s) => ({
      ...s,
      auditLogs: [
        {
          id: "al" + Date.now(),
          user: s.currentUser.name,
          action,
          entity,
          at: new Date().toISOString(),
        },
        ...s.auditLogs,
      ].slice(0, 200),
    }));
  };

  const reset = () => {
    localStorage.removeItem(KEY);
    setState(initial);
  };

  return (
    <StoreContext.Provider value={{ ...state, setState, log, reset }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within StoreProvider");
  return ctx;
}

export const uid = (p = "id") => p + "_" + Math.random().toString(36).slice(2, 9);
