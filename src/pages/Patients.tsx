import { useMemo, useState } from "react";
import { useStore, uid } from "../store";
import { Badge, Button, Card, Confirm, EmptyState, Input, Label, Modal, Select, Textarea } from "../components/UI";
import { IconDownload, IconEdit, IconPlus, IconSearch, IconTrash, IconUser } from "../components/Icon";
import type { Patient } from "../types";

const empty: Omit<Patient, "id" | "registeredAt"> = {
  name: "", dob: "", gender: "Male", phone: "", email: "", address: "",
  emergencyContact: "", bloodGroup: "", allergies: "", medicalHistory: "",
};

export default function Patients() {
  const { patients, setState, log, appointments, invoices, treatments } = useStore();
  const [q, setQ] = useState("");
  const [gender, setGender] = useState("all");
  const [page, setPage] = useState(1);
  const pageSize = 8;
  const [modal, setModal] = useState<{ mode: "add" | "edit" | "view"; data: any } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return patients.filter((p) => {
      const matchQ = !q || p.name.toLowerCase().includes(q.toLowerCase()) ||
        p.phone.includes(q) || (p.email || "").toLowerCase().includes(q.toLowerCase());
      const matchG = gender === "all" || p.gender === gender;
      return matchQ && matchG;
    });
  }, [patients, q, gender]);

  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageData = filtered.slice((page - 1) * pageSize, page * pageSize);

  const save = (form: any) => {
    if (modal?.mode === "add") {
      const newP: Patient = { ...form, id: uid("p"), registeredAt: new Date().toISOString().slice(0, 10) };
      setState((s) => ({ ...s, patients: [newP, ...s.patients] }));
      log("Created patient", form.name);
    } else if (modal?.mode === "edit") {
      setState((s) => ({ ...s, patients: s.patients.map((p) => (p.id === modal.data.id ? { ...p, ...form } : p)) }));
      log("Updated patient", form.name);
    }
    setModal(null);
  };

  const del = (id: string) => {
    const p = patients.find((x) => x.id === id);
    setState((s) => ({ ...s, patients: s.patients.filter((x) => x.id !== id) }));
    log("Deleted patient", p?.name || id);
  };

  const exportCSV = () => {
    const header = ["Name", "Gender", "DOB", "Phone", "Email", "Address", "Blood Group", "Registered"];
    const rows = filtered.map((p) => [p.name, p.gender, p.dob, p.phone, p.email || "", p.address, p.bloodGroup || "", p.registeredAt]);
    const csv = [header, ...rows].map((r) => r.map((c) => `"${(c + "").replace(/"/g, '""')}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = "patients.csv"; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Patients</h1>
          <p className="text-sm text-slate-500 mt-1">{patients.length} total patients registered</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportCSV}><IconDownload className="w-4 h-4" /> Export</Button>
          <Button onClick={() => setModal({ mode: "add", data: empty })}><IconPlus className="w-4 h-4" /> Add Patient</Button>
        </div>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-[200px]">
            <IconSearch className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <Input value={q} onChange={(e) => { setQ(e.target.value); setPage(1); }} placeholder="Search by name, phone, email..." className="pl-9" />
          </div>
          <Select value={gender} onChange={(e) => setGender(e.target.value)} className="!w-auto min-w-[120px]">
            <option value="all">All Genders</option>
            <option>Male</option>
            <option>Female</option>
            <option>Other</option>
          </Select>
        </div>
      </Card>

      <Card>
        {pageData.length === 0 ? (
          <EmptyState title="No patients found" description="Try adjusting your search or filters" icon={<IconUser className="w-6 h-6" />} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="text-left px-4 py-3 font-semibold">Patient</th>
                  <th className="text-left px-4 py-3 font-semibold">Contact</th>
                  <th className="text-left px-4 py-3 font-semibold">Gender / Age</th>
                  <th className="text-left px-4 py-3 font-semibold">Blood</th>
                  <th className="text-left px-4 py-3 font-semibold">Registered</th>
                  <th className="text-right px-4 py-3 font-semibold">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageData.map((p) => {
                  const age = p.dob ? Math.floor((Date.now() - new Date(p.dob).getTime()) / (365.25 * 86400000)) : "";
                  return (
                    <tr key={p.id} className="hover:bg-slate-50 transition">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-9 w-9 rounded-full bg-gradient-to-br from-sky-400 to-violet-500 text-white flex items-center justify-center text-xs font-semibold">
                            {p.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                          </div>
                          <div>
                            <div className="font-medium text-slate-800">{p.name}</div>
                            <div className="text-xs text-slate-500">#{p.id}</div>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-700">{p.phone}</div>
                        <div className="text-xs text-slate-500">{p.email || "—"}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="text-slate-700">{p.gender}</div>
                        <div className="text-xs text-slate-500">{age} yrs</div>
                      </td>
                      <td className="px-4 py-3">
                        {p.bloodGroup ? <Badge color="rose">{p.bloodGroup}</Badge> : <span className="text-slate-400">—</span>}
                      </td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{p.registeredAt}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <button onClick={() => setModal({ mode: "view", data: p })} className="p-1.5 hover:bg-sky-50 text-sky-600 rounded" title="View">
                            <IconUser className="w-4 h-4" />
                          </button>
                          <button onClick={() => setModal({ mode: "edit", data: p })} className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded" title="Edit">
                            <IconEdit className="w-4 h-4" />
                          </button>
                          <button onClick={() => setConfirmId(p.id)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded" title="Delete">
                            <IconTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {filtered.length > 0 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-200 text-sm text-slate-600">
            <div>Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length}</div>
            <div className="flex gap-1">
              <Button size="sm" variant="outline" onClick={() => setPage(Math.max(1, page - 1))} disabled={page === 1}>Prev</Button>
              <div className="px-3 py-1.5 text-xs">Page {page} of {pages}</div>
              <Button size="sm" variant="outline" onClick={() => setPage(Math.min(pages, page + 1))} disabled={page === pages}>Next</Button>
            </div>
          </div>
        )}
      </Card>

      {modal && modal.mode !== "view" && (
        <PatientForm
          mode={modal.mode}
          initial={modal.data}
          onClose={() => setModal(null)}
          onSave={save}
        />
      )}

      {modal && modal.mode === "view" && (
        <Modal open onClose={() => setModal(null)} title="Patient Profile" size="lg">
          <PatientProfile patient={modal.data} appointments={appointments} invoices={invoices} treatments={treatments} />
        </Modal>
      )}

      <Confirm
        open={!!confirmId}
        onClose={() => setConfirmId(null)}
        onConfirm={() => confirmId && del(confirmId)}
        title="Delete Patient"
        message="Are you sure you want to delete this patient? This action cannot be undone."
      />
    </div>
  );
}

function PatientForm({ mode, initial, onClose, onSave }: any) {
  const [f, setF] = useState(initial);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));

  return (
    <Modal open onClose={onClose} title={mode === "add" ? "Add Patient" : "Edit Patient"} size="lg">
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><Label>Full Name *</Label><Input value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><Label>Date of Birth</Label><Input type="date" value={f.dob} onChange={(e) => set("dob", e.target.value)} /></div>
        <div>
          <Label>Gender</Label>
          <Select value={f.gender} onChange={(e) => set("gender", e.target.value)}>
            <option>Male</option><option>Female</option><option>Other</option>
          </Select>
        </div>
        <div><Label>Phone *</Label><Input value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        <div><Label>Email</Label><Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div className="col-span-2"><Label>Address</Label><Input value={f.address} onChange={(e) => set("address", e.target.value)} /></div>
        <div><Label>Emergency Contact</Label><Input value={f.emergencyContact} onChange={(e) => set("emergencyContact", e.target.value)} /></div>
        <div>
          <Label>Blood Group</Label>
          <Select value={f.bloodGroup} onChange={(e) => set("bloodGroup", e.target.value)}>
            <option value="">—</option>
            {["A+","A-","B+","B-","AB+","AB-","O+","O-"].map((b) => <option key={b}>{b}</option>)}
          </Select>
        </div>
        <div className="col-span-2"><Label>Allergies</Label><Input value={f.allergies} onChange={(e) => set("allergies", e.target.value)} placeholder="e.g. Penicillin, Latex" /></div>
        <div className="col-span-2"><Label>Medical History</Label><Textarea rows={2} value={f.medicalHistory} onChange={(e) => set("medicalHistory", e.target.value)} /></div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => f.name && f.phone && onSave(f)}>{mode === "add" ? "Add Patient" : "Save Changes"}</Button>
      </div>
    </Modal>
  );
}

function PatientProfile({ patient, appointments, invoices, treatments }: any) {
  const visits = appointments.filter((a: any) => a.patientId === patient.id);
  const bills = invoices.filter((i: any) => i.patientId === patient.id);
  const age = patient.dob ? Math.floor((Date.now() - new Date(patient.dob).getTime()) / (365.25 * 86400000)) : "—";

  return (
    <div className="space-y-5">
      <div className="flex items-start gap-4 pb-4 border-b border-slate-200">
        <div className="h-16 w-16 rounded-full bg-gradient-to-br from-sky-400 to-violet-500 text-white flex items-center justify-center text-xl font-semibold">
          {patient.name.split(" ").map((n: string) => n[0]).slice(0, 2).join("")}
        </div>
        <div className="flex-1">
          <h3 className="text-lg font-semibold text-slate-800">{patient.name}</h3>
          <div className="flex gap-2 mt-1">
            <Badge color="sky">{patient.gender}</Badge>
            <Badge color="slate">{age} yrs</Badge>
            {patient.bloodGroup && <Badge color="rose">{patient.bloodGroup}</Badge>}
          </div>
          <div className="text-sm text-slate-600 mt-2">{patient.phone} • {patient.email || "no email"}</div>
          <div className="text-xs text-slate-500 mt-0.5">{patient.address}</div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 text-sm">
        <div><span className="text-slate-500">Emergency:</span> {patient.emergencyContact || "—"}</div>
        <div><span className="text-slate-500">Registered:</span> {patient.registeredAt}</div>
        <div className="col-span-2"><span className="text-slate-500">Allergies:</span> {patient.allergies || "None"}</div>
        <div className="col-span-2"><span className="text-slate-500">Medical History:</span> {patient.medicalHistory || "—"}</div>
      </div>

      <div>
        <h4 className="text-sm font-semibold mb-2 text-slate-700">Visit History ({visits.length})</h4>
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {visits.length === 0 && <p className="text-xs text-slate-500">No visits yet.</p>}
          {visits.map((v: any) => {
            const t = treatments.find((x: any) => x.id === v.treatmentId);
            return (
              <div key={v.id} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded">
                <div>
                  <span className="font-medium text-slate-700">{v.date} {v.time}</span> • {t?.name}
                </div>
                <Badge color="slate">{v.status}</Badge>
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <h4 className="text-sm font-semibold mb-2 text-slate-700">Billing ({bills.length})</h4>
        <div className="space-y-1.5 max-h-40 overflow-y-auto">
          {bills.length === 0 && <p className="text-xs text-slate-500">No invoices.</p>}
          {bills.map((b: any) => (
            <div key={b.id} className="flex justify-between items-center text-xs p-2 bg-slate-50 rounded">
              <div><span className="font-medium">#{b.id}</span> • {b.date}</div>
              <div className="flex items-center gap-2">
                <span>NPR {b.total.toLocaleString()}</span>
                <Badge color={b.status === "Paid" ? "emerald" : b.status === "Partial" ? "amber" : "rose"}>{b.status}</Badge>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
