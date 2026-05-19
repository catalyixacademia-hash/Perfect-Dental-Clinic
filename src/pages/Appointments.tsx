import { useMemo, useState } from "react";
import { useStore, uid } from "../store";
import { Badge, Button, Card, Confirm, EmptyState, Input, Label, Modal, Select, Textarea } from "../components/UI";
import { IconCalendar, IconEdit, IconPlus, IconTrash } from "../components/Icon";
import type { Appointment, AppointmentStatus } from "../types";

const STATUSES: AppointmentStatus[] = ["Scheduled", "Confirmed", "In Progress", "Completed", "Cancelled", "No-show"];
const statusColor: Record<AppointmentStatus, any> = {
  Scheduled: "sky", Confirmed: "blue", "In Progress": "violet",
  Completed: "emerald", Cancelled: "slate", "No-show": "rose",
};

const todayStr = new Date().toISOString().slice(0, 10);
const emptyAppt: Omit<Appointment, "id" | "createdAt"> = {
  patientId: "", dentistId: "", treatmentId: "", date: todayStr, time: "10:00", duration: 30, status: "Scheduled", notes: "",
};

export default function Appointments() {
  const { appointments, patients, dentists, treatments, setState, log } = useStore();
  const [view, setView] = useState<"list" | "calendar">("list");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dentistFilter, setDentistFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("");
  const [modal, setModal] = useState<{ mode: "add" | "edit"; data: any } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return appointments
      .filter((a) => statusFilter === "all" || a.status === statusFilter)
      .filter((a) => dentistFilter === "all" || a.dentistId === dentistFilter)
      .filter((a) => !dateFilter || a.date === dateFilter)
      .sort((a, b) => (b.date + b.time).localeCompare(a.date + a.time));
  }, [appointments, statusFilter, dentistFilter, dateFilter]);

  const save = (form: any) => {
    if (modal?.mode === "add") {
      const n: Appointment = { ...form, id: uid("a"), createdAt: new Date().toISOString().slice(0, 10) };
      setState((s) => ({ ...s, appointments: [n, ...s.appointments] }));
      log("Created appointment", `#${n.id}`);
    } else {
      setState((s) => ({ ...s, appointments: s.appointments.map((a) => a.id === modal!.data.id ? { ...a, ...form } : a) }));
      log("Updated appointment", `#${modal!.data.id}`);
    }
    setModal(null);
  };

  const updateStatus = (id: string, status: AppointmentStatus) => {
    setState((s) => ({ ...s, appointments: s.appointments.map((a) => a.id === id ? { ...a, status } : a) }));
    log("Changed status", `#${id} → ${status}`);
  };

  const del = (id: string) => {
    setState((s) => ({ ...s, appointments: s.appointments.filter((a) => a.id !== id) }));
    log("Deleted appointment", `#${id}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
          <p className="text-sm text-slate-500 mt-1">Manage clinic appointments and scheduling</p>
        </div>
        <div className="flex gap-2">
          <div className="flex rounded-lg border border-slate-300 overflow-hidden bg-white">
            <button onClick={() => setView("list")} className={`px-3 py-2 text-xs font-medium ${view === "list" ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>List</button>
            <button onClick={() => setView("calendar")} className={`px-3 py-2 text-xs font-medium ${view === "calendar" ? "bg-sky-600 text-white" : "text-slate-600 hover:bg-slate-50"}`}>Calendar</button>
          </div>
          <Button onClick={() => setModal({ mode: "add", data: emptyAppt })}><IconPlus className="w-4 h-4" /> New Appointment</Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-3">
          <div className="flex-1 min-w-[150px]">
            <Label>Status</Label>
            <Select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
              <option value="all">All Statuses</option>
              {STATUSES.map((s) => <option key={s}>{s}</option>)}
            </Select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <Label>Dentist</Label>
            <Select value={dentistFilter} onChange={(e) => setDentistFilter(e.target.value)}>
              <option value="all">All Dentists</option>
              {dentists.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </Select>
          </div>
          <div className="flex-1 min-w-[150px]">
            <Label>Date</Label>
            <Input type="date" value={dateFilter} onChange={(e) => setDateFilter(e.target.value)} />
          </div>
          <div className="flex items-end">
            <Button variant="outline" size="sm" onClick={() => { setStatusFilter("all"); setDentistFilter("all"); setDateFilter(""); }}>Reset</Button>
          </div>
        </div>
      </Card>

      {view === "list" ? (
        <Card>
          {filtered.length === 0 ? (
            <EmptyState title="No appointments" description="Try adjusting filters or create a new one." icon={<IconCalendar className="w-6 h-6" />} />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                  <tr>
                    <th className="text-left px-4 py-3 font-semibold">Date / Time</th>
                    <th className="text-left px-4 py-3 font-semibold">Patient</th>
                    <th className="text-left px-4 py-3 font-semibold">Dentist</th>
                    <th className="text-left px-4 py-3 font-semibold">Treatment</th>
                    <th className="text-left px-4 py-3 font-semibold">Status</th>
                    <th className="text-right px-4 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filtered.map((a) => {
                    const p = patients.find((x) => x.id === a.patientId);
                    const d = dentists.find((x) => x.id === a.dentistId);
                    const t = treatments.find((x) => x.id === a.treatmentId);
                    return (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3">
                          <div className="font-medium text-slate-800">{a.date}</div>
                          <div className="text-xs text-slate-500">{a.time} • {a.duration}min</div>
                        </td>
                        <td className="px-4 py-3 text-slate-700">{p?.name || "—"}</td>
                        <td className="px-4 py-3 text-slate-700">{d?.name || "—"}</td>
                        <td className="px-4 py-3 text-slate-700">{t?.name || "—"}</td>
                        <td className="px-4 py-3">
                          <Select value={a.status} onChange={(e) => updateStatus(a.id, e.target.value as AppointmentStatus)} className="!w-auto !py-1 !text-xs">
                            {STATUSES.map((s) => <option key={s}>{s}</option>)}
                          </Select>
                        </td>
                        <td className="px-4 py-3 text-right">
                          <div className="inline-flex gap-1">
                            <Badge color={statusColor[a.status]}>{a.status}</Badge>
                            <button onClick={() => setModal({ mode: "edit", data: a })} className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded ml-1"><IconEdit className="w-4 h-4" /></button>
                            <button onClick={() => setConfirmId(a.id)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded"><IconTrash className="w-4 h-4" /></button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </Card>
      ) : (
        <CalendarView appts={filtered} patients={patients} dentists={dentists} onClick={(a: Appointment) => setModal({ mode: "edit", data: a })} />
      )}

      {modal && <ApptForm mode={modal.mode} initial={modal.data} onClose={() => setModal(null)} onSave={save} patients={patients} dentists={dentists} treatments={treatments} />}
      <Confirm open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={() => confirmId && del(confirmId)} title="Cancel Appointment" message="Are you sure you want to delete this appointment?" />
    </div>
  );
}

function ApptForm({ mode, initial, onClose, onSave, patients, dentists, treatments }: any) {
  const [f, setF] = useState(initial);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));

  // auto-fill duration from treatment
  const onTreatment = (id: string) => {
    const t = treatments.find((x: any) => x.id === id);
    setF((x: any) => ({ ...x, treatmentId: id, duration: t?.duration || x.duration }));
  };

  return (
    <Modal open onClose={onClose} title={mode === "add" ? "New Appointment" : "Edit Appointment"} size="lg">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2">
          <Label>Patient *</Label>
          <Select value={f.patientId} onChange={(e) => set("patientId", e.target.value)}>
            <option value="">Select patient...</option>
            {patients.map((p: any) => <option key={p.id} value={p.id}>{p.name} ({p.phone})</option>)}
          </Select>
        </div>
        <div>
          <Label>Dentist *</Label>
          <Select value={f.dentistId} onChange={(e) => set("dentistId", e.target.value)}>
            <option value="">Select dentist...</option>
            {dentists.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </Select>
        </div>
        <div>
          <Label>Treatment *</Label>
          <Select value={f.treatmentId} onChange={(e) => onTreatment(e.target.value)}>
            <option value="">Select treatment...</option>
            {treatments.map((t: any) => <option key={t.id} value={t.id}>{t.name} ({t.duration}min)</option>)}
          </Select>
        </div>
        <div><Label>Date *</Label><Input type="date" value={f.date} onChange={(e) => set("date", e.target.value)} /></div>
        <div><Label>Time *</Label><Input type="time" value={f.time} onChange={(e) => set("time", e.target.value)} /></div>
        <div><Label>Duration (min)</Label><Input type="number" value={f.duration} onChange={(e) => set("duration", +e.target.value)} /></div>
        <div>
          <Label>Status</Label>
          <Select value={f.status} onChange={(e) => set("status", e.target.value)}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </Select>
        </div>
        <div className="col-span-2"><Label>Notes</Label><Textarea rows={2} value={f.notes} onChange={(e) => set("notes", e.target.value)} /></div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => f.patientId && f.dentistId && f.treatmentId && onSave(f)}>{mode === "add" ? "Create" : "Save"}</Button>
      </div>
    </Modal>
  );
}

function CalendarView({ appts, patients, dentists, onClick }: any) {
  const [cursor, setCursor] = useState(new Date());
  const year = cursor.getFullYear();
  const month = cursor.getMonth();
  const first = new Date(year, month, 1);
  const last = new Date(year, month + 1, 0);
  const startDay = first.getDay();
  const daysInMonth = last.getDate();

  const cells: ({ date: string; day: number } | null)[] = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) {
    const date = new Date(year, month, d).toISOString().slice(0, 10);
    cells.push({ date, day: d });
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="text-lg font-semibold text-slate-800">
          {cursor.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
        </div>
        <div className="flex gap-1">
          <Button variant="outline" size="sm" onClick={() => setCursor(new Date(year, month - 1, 1))}>‹ Prev</Button>
          <Button variant="outline" size="sm" onClick={() => setCursor(new Date())}>Today</Button>
          <Button variant="outline" size="sm" onClick={() => setCursor(new Date(year, month + 1, 1))}>Next ›</Button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-px bg-slate-200 border border-slate-200 rounded-lg overflow-hidden">
        {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((d) => (
          <div key={d} className="bg-slate-50 px-2 py-2 text-xs font-semibold text-slate-600 text-center">{d}</div>
        ))}
        {cells.map((c, i) => {
          if (!c) return <div key={i} className="bg-slate-50 min-h-[90px]" />;
          const dayAppts = appts.filter((a: any) => a.date === c.date);
          const isToday = c.date === new Date().toISOString().slice(0, 10);
          return (
            <div key={i} className={`bg-white min-h-[90px] p-1.5 ${isToday ? "ring-2 ring-sky-500 ring-inset" : ""}`}>
              <div className={`text-xs font-semibold mb-1 ${isToday ? "text-sky-600" : "text-slate-700"}`}>{c.day}</div>
              <div className="space-y-0.5">
                {dayAppts.slice(0, 3).map((a: any) => {
                  const p = patients.find((x: any) => x.id === a.patientId);
                  const d = dentists.find((x: any) => x.id === a.dentistId);
                  return (
                    <button
                      key={a.id}
                      onClick={() => onClick(a)}
                      title={`${a.time} ${p?.name} • ${d?.name}`}
                      className="w-full text-left text-[10px] px-1.5 py-0.5 rounded bg-sky-100 text-sky-800 truncate hover:bg-sky-200"
                    >
                      {a.time} {p?.name?.split(" ")[0]}
                    </button>
                  );
                })}
                {dayAppts.length > 3 && <div className="text-[10px] text-slate-500 px-1.5">+{dayAppts.length - 3} more</div>}
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
