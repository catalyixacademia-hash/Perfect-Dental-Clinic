import { useState } from "react";
import { useStore, uid } from "../store";
import { Badge, Button, Card, Confirm, Input, Label, Modal } from "../components/UI";
import { IconEdit, IconPlus, IconStethoscope, IconTrash } from "../components/Icon";
import type { Dentist } from "../types";

const empty: Omit<Dentist, "id"> = {
  name: "", specialty: "", qualifications: "", phone: "", email: "", availability: "",
};

export default function Staff() {
  const { dentists, appointments, invoices, treatments, setState, log } = useStore();
  const [modal, setModal] = useState<{ mode: "add" | "edit"; data: any } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const save = (form: any) => {
    if (modal?.mode === "add") {
      const n: Dentist = { ...form, id: uid("d") };
      setState((s) => ({ ...s, dentists: [n, ...s.dentists] }));
      log("Added dentist", form.name);
    } else {
      setState((s) => ({ ...s, dentists: s.dentists.map((d) => d.id === modal!.data.id ? { ...d, ...form } : d) }));
      log("Updated dentist", form.name);
    }
    setModal(null);
  };
  const del = (id: string) => {
    const d = dentists.find((x) => x.id === id);
    setState((s) => ({ ...s, dentists: s.dentists.filter((x) => x.id !== id) }));
    log("Deleted dentist", d?.name || id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Staff & Dentists</h1>
          <p className="text-sm text-slate-500 mt-1">{dentists.length} active dentists</p>
        </div>
        <Button onClick={() => setModal({ mode: "add", data: empty })}><IconPlus className="w-4 h-4" /> Add Dentist</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {dentists.map((d) => {
          const completed = appointments.filter((a) => a.dentistId === d.id && a.status === "Completed");
          const revenue = completed.reduce((s, a) => {
            const inv = invoices.find((i) => i.appointmentId === a.id);
            const t = treatments.find((tr) => tr.id === a.treatmentId);
            return s + (inv?.paid || 0) + (inv ? 0 : t?.price || 0);
          }, 0);
          return (
            <Card key={d.id} className="p-5">
              <div className="flex items-start gap-3">
                <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-sky-500 to-emerald-500 text-white flex items-center justify-center text-base font-semibold shadow-md">
                  {d.name.replace("Dr. ", "").split(" ").map((n) => n[0]).slice(0, 2).join("")}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-slate-800">{d.name}</div>
                  <Badge color="sky">{d.specialty}</Badge>
                  <div className="text-xs text-slate-500 mt-1.5">{d.qualifications}</div>
                </div>
                <div className="flex gap-0.5">
                  <button onClick={() => setModal({ mode: "edit", data: d })} className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded"><IconEdit className="w-4 h-4" /></button>
                  <button onClick={() => setConfirmId(d.id)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded"><IconTrash className="w-4 h-4" /></button>
                </div>
              </div>
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-1.5 text-xs">
                <div className="text-slate-600"><span className="text-slate-400">Phone:</span> {d.phone}</div>
                <div className="text-slate-600 truncate"><span className="text-slate-400">Email:</span> {d.email}</div>
                <div className="text-slate-600"><span className="text-slate-400">Hours:</span> {d.availability}</div>
              </div>
              <div className="mt-3 grid grid-cols-2 gap-2 text-center pt-3 border-t border-slate-100">
                <div>
                  <div className="text-lg font-bold text-sky-600">{completed.length}</div>
                  <div className="text-[10px] text-slate-500 uppercase">Completed</div>
                </div>
                <div>
                  <div className="text-lg font-bold text-emerald-600">NPR {(revenue / 1000).toFixed(0)}k</div>
                  <div className="text-[10px] text-slate-500 uppercase">Revenue</div>
                </div>
              </div>
            </Card>
          );
        })}
        {dentists.length === 0 && (
          <Card className="col-span-full p-10 text-center text-slate-500">
            <IconStethoscope className="w-10 h-10 mx-auto mb-2 text-slate-300" />
            No dentists. Click "Add Dentist" to start.
          </Card>
        )}
      </div>

      {modal && (
        <Modal open onClose={() => setModal(null)} title={modal.mode === "add" ? "Add Dentist" : "Edit Dentist"} size="lg">
          <DentistForm initial={modal.data} onSave={save} onClose={() => setModal(null)} />
        </Modal>
      )}
      <Confirm open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={() => confirmId && del(confirmId)} title="Delete Dentist" message="Remove this dentist from the system?" />
    </div>
  );
}

function DentistForm({ initial, onSave, onClose }: any) {
  const [f, setF] = useState(initial);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><Label>Name *</Label><Input value={f.name} onChange={(e) => set("name", e.target.value)} placeholder="Dr. Full Name" /></div>
        <div><Label>Specialty *</Label><Input value={f.specialty} onChange={(e) => set("specialty", e.target.value)} placeholder="e.g. Orthodontist" /></div>
        <div><Label>Qualifications</Label><Input value={f.qualifications} onChange={(e) => set("qualifications", e.target.value)} placeholder="BDS, MDS..." /></div>
        <div><Label>Phone</Label><Input value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
        <div><Label>Email</Label><Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
        <div className="col-span-2"><Label>Availability</Label><Input value={f.availability} onChange={(e) => set("availability", e.target.value)} placeholder="e.g. Mon-Fri 9-5" /></div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => f.name && f.specialty && onSave(f)}>Save</Button>
      </div>
    </>
  );
}
