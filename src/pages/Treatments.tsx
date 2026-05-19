import { useMemo, useState } from "react";
import { useStore, uid } from "../store";
import { Badge, Button, Card, Confirm, EmptyState, Input, Label, Modal, Select, Textarea } from "../components/UI";
import { IconEdit, IconPlus, IconTooth, IconTrash } from "../components/Icon";
import type { Treatment } from "../types";

const empty: Omit<Treatment, "id"> = { name: "", category: "Preventive", description: "", duration: 30, price: 1000 };

const CATEGORIES = ["Preventive", "Restorative", "Endodontics", "Surgery", "Orthodontics", "Cosmetic", "Implants", "Prosthodontics"];

export default function Treatments() {
  const { treatments, setState, log } = useStore();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<{ mode: "add" | "edit"; data: any } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() =>
    treatments
      .filter((t) => cat === "all" || t.category === cat)
      .filter((t) => !q || t.name.toLowerCase().includes(q.toLowerCase())),
  [treatments, cat, q]);

  const save = (form: any) => {
    if (modal?.mode === "add") {
      const n: Treatment = { ...form, id: uid("t") };
      setState((s) => ({ ...s, treatments: [n, ...s.treatments] }));
      log("Added treatment", form.name);
    } else {
      setState((s) => ({ ...s, treatments: s.treatments.map((t) => t.id === modal!.data.id ? { ...t, ...form } : t) }));
      log("Updated treatment", form.name);
    }
    setModal(null);
  };
  const del = (id: string) => {
    const t = treatments.find((x) => x.id === id);
    setState((s) => ({ ...s, treatments: s.treatments.filter((x) => x.id !== id) }));
    log("Deleted treatment", t?.name || id);
  };

  const catColors: any = {
    Preventive: "emerald", Restorative: "sky", Endodontics: "violet", Surgery: "rose",
    Orthodontics: "blue", Cosmetic: "amber", Implants: "slate", Prosthodontics: "blue",
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Treatments & Services</h1>
          <p className="text-sm text-slate-500 mt-1">{treatments.length} services in catalog</p>
        </div>
        <Button onClick={() => setModal({ mode: "add", data: empty })}><IconPlus className="w-4 h-4" /> Add Treatment</Button>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search treatments..." className="flex-1 min-w-[200px]" />
          <Select value={cat} onChange={(e) => setCat(e.target.value)} className="!w-auto min-w-[160px]">
            <option value="all">All Categories</option>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </div>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filtered.map((t) => (
          <Card key={t.id} className="p-5 hover:shadow-md transition">
            <div className="flex items-start justify-between mb-2">
              <div className="h-10 w-10 rounded-lg bg-sky-50 text-sky-600 flex items-center justify-center">
                <IconTooth className="w-5 h-5" />
              </div>
              <Badge color={catColors[t.category] || "slate"}>{t.category}</Badge>
            </div>
            <h3 className="font-semibold text-slate-800 mt-2">{t.name}</h3>
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">{t.description}</p>
            <div className="flex items-center justify-between mt-4 pt-3 border-t border-slate-100">
              <div>
                <div className="text-lg font-bold text-emerald-600">NPR {t.price.toLocaleString()}</div>
                <div className="text-[10px] text-slate-500">{t.duration} minutes</div>
              </div>
              <div className="flex gap-1">
                <button onClick={() => setModal({ mode: "edit", data: t })} className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded"><IconEdit className="w-4 h-4" /></button>
                <button onClick={() => setConfirmId(t.id)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded"><IconTrash className="w-4 h-4" /></button>
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && <Card className="col-span-full"><EmptyState title="No treatments found" icon={<IconTooth className="w-6 h-6" />} /></Card>}
      </div>

      {modal && (
        <Modal open onClose={() => setModal(null)} title={modal.mode === "add" ? "Add Treatment" : "Edit Treatment"} size="md">
          <TreatmentForm initial={modal.data} onSave={save} onClose={() => setModal(null)} />
        </Modal>
      )}
      <Confirm open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={() => confirmId && del(confirmId)} title="Delete Treatment" message="Are you sure?" />
    </div>
  );
}

function TreatmentForm({ initial, onSave, onClose }: any) {
  const [f, setF] = useState(initial);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  return (
    <>
      <div className="space-y-3">
        <div><Label>Name *</Label><Input value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Category</Label>
            <Select value={f.category} onChange={(e) => set("category", e.target.value)}>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </Select>
          </div>
          <div><Label>Duration (min)</Label><Input type="number" value={f.duration} onChange={(e) => set("duration", +e.target.value)} /></div>
        </div>
        <div><Label>Price (NPR)</Label><Input type="number" value={f.price} onChange={(e) => set("price", +e.target.value)} /></div>
        <div><Label>Description</Label><Textarea rows={2} value={f.description} onChange={(e) => set("description", e.target.value)} /></div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => f.name && onSave(f)}>Save</Button>
      </div>
    </>
  );
}
