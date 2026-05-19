import { useMemo, useState } from "react";
import { useStore, uid } from "../store";
import { Badge, Button, Card, Confirm, EmptyState, Input, Label, Modal, Select } from "../components/UI";
import { IconDownload, IconEdit, IconPlus, IconReceipt, IconTrash } from "../components/Icon";
import type { Invoice, PaymentMethod } from "../types";

const methods: PaymentMethod[] = ["Cash", "Card", "Digital Wallet", "Insurance"];

export default function Billing() {
  const { invoices, patients, treatments, setState, log } = useStore();
  const [status, setStatus] = useState("all");
  const [q, setQ] = useState("");
  const [modal, setModal] = useState<{ mode: "add" | "edit" | "view"; data: any } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return invoices
      .filter((i) => status === "all" || i.status === status)
      .filter((i) => {
        if (!q) return true;
        const p = patients.find((x) => x.id === i.patientId);
        return p?.name.toLowerCase().includes(q.toLowerCase()) || i.id.includes(q);
      })
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [invoices, patients, status, q]);

  const totals = useMemo(() => ({
    total: filtered.reduce((s, i) => s + i.total, 0),
    paid: filtered.reduce((s, i) => s + i.paid, 0),
    outstanding: filtered.reduce((s, i) => s + (i.total - i.paid), 0),
  }), [filtered]);

  const save = (form: any) => {
    const total = form.items.reduce((s: number, it: any) => s + it.qty * it.price, 0);
    const stat = form.paid >= total ? "Paid" : form.paid > 0 ? "Partial" : "Unpaid";
    const data = { ...form, total, status: stat };
    if (modal?.mode === "add") {
      const n: Invoice = { ...data, id: uid("i") };
      setState((s) => ({ ...s, invoices: [n, ...s.invoices] }));
      log("Created invoice", `#${n.id}`);
    } else {
      setState((s) => ({ ...s, invoices: s.invoices.map((i) => i.id === modal!.data.id ? { ...i, ...data } : i) }));
      log("Updated invoice", `#${modal!.data.id}`);
    }
    setModal(null);
  };
  const del = (id: string) => {
    setState((s) => ({ ...s, invoices: s.invoices.filter((i) => i.id !== id) }));
    log("Deleted invoice", `#${id}`);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Billing & Payments</h1>
          <p className="text-sm text-slate-500 mt-1">{invoices.length} invoices generated</p>
        </div>
        <Button onClick={() => setModal({ mode: "add", data: { patientId: "", items: [{ treatmentId: treatments[0]?.id || "", qty: 1, price: treatments[0]?.price || 0 }], paid: 0, method: "Cash", date: new Date().toISOString().slice(0, 10), notes: "" } })}><IconPlus className="w-4 h-4" /> New Invoice</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">Total Billed</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">NPR {totals.total.toLocaleString()}</div>
          <div className="text-xs text-slate-500 mt-2">{filtered.length} invoices</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">Collected</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">NPR {totals.paid.toLocaleString()}</div>
          <div className="text-xs text-emerald-600 mt-2">{Math.round((totals.paid / Math.max(1, totals.total)) * 100)}% collected</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">Outstanding</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">NPR {totals.outstanding.toLocaleString()}</div>
          <div className="text-xs text-rose-500 mt-2">Pending collection</div>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by patient or invoice ID..." className="flex-1 min-w-[200px]" />
          <Select value={status} onChange={(e) => setStatus(e.target.value)} className="!w-auto min-w-[140px]">
            <option value="all">All Statuses</option>
            <option>Paid</option><option>Partial</option><option>Unpaid</option>
          </Select>
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState title="No invoices" icon={<IconReceipt className="w-6 h-6" />} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Invoice</th>
                  <th className="text-left px-4 py-3">Patient</th>
                  <th className="text-left px-4 py-3">Date</th>
                  <th className="text-right px-4 py-3">Total</th>
                  <th className="text-right px-4 py-3">Paid</th>
                  <th className="text-left px-4 py-3">Status</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((i) => {
                  const p = patients.find((x) => x.id === i.patientId);
                  return (
                    <tr key={i.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-mono text-xs text-slate-700">#{i.id}</td>
                      <td className="px-4 py-3 text-slate-700">{p?.name || "—"}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{i.date}</td>
                      <td className="px-4 py-3 text-right font-medium">NPR {i.total.toLocaleString()}</td>
                      <td className="px-4 py-3 text-right text-emerald-700">NPR {i.paid.toLocaleString()}</td>
                      <td className="px-4 py-3">
                        <Badge color={i.status === "Paid" ? "emerald" : i.status === "Partial" ? "amber" : "rose"}>{i.status}</Badge>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
                          <button onClick={() => setModal({ mode: "view", data: i })} className="p-1.5 hover:bg-sky-50 text-sky-600 rounded" title="View"><IconDownload className="w-4 h-4" /></button>
                          <button onClick={() => setModal({ mode: "edit", data: i })} className="p-1.5 hover:bg-emerald-50 text-emerald-600 rounded"><IconEdit className="w-4 h-4" /></button>
                          <button onClick={() => setConfirmId(i.id)} className="p-1.5 hover:bg-rose-50 text-rose-600 rounded"><IconTrash className="w-4 h-4" /></button>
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

      {modal && modal.mode !== "view" && (
        <InvoiceForm mode={modal.mode} initial={modal.data} onSave={save} onClose={() => setModal(null)} patients={patients} treatments={treatments} />
      )}
      {modal && modal.mode === "view" && (
        <Modal open onClose={() => setModal(null)} title={`Receipt #${modal.data.id}`} size="md">
          <Receipt invoice={modal.data} patients={patients} treatments={treatments} />
        </Modal>
      )}
      <Confirm open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={() => confirmId && del(confirmId)} title="Delete Invoice" message="Are you sure?" />
    </div>
  );
}

function InvoiceForm({ mode, initial, onSave, onClose, patients, treatments }: any) {
  const [f, setF] = useState(initial);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  const total = f.items.reduce((s: number, it: any) => s + it.qty * it.price, 0);

  const updateItem = (idx: number, key: string, value: any) => {
    setF((x: any) => ({
      ...x,
      items: x.items.map((it: any, i: number) => {
        if (i !== idx) return it;
        if (key === "treatmentId") {
          const t = treatments.find((tr: any) => tr.id === value);
          return { ...it, treatmentId: value, price: t?.price || it.price };
        }
        return { ...it, [key]: value };
      }),
    }));
  };
  const addItem = () => setF((x: any) => ({ ...x, items: [...x.items, { treatmentId: treatments[0]?.id || "", qty: 1, price: treatments[0]?.price || 0 }] }));
  const removeItem = (idx: number) => setF((x: any) => ({ ...x, items: x.items.filter((_: any, i: number) => i !== idx) }));

  return (
    <Modal open onClose={onClose} title={mode === "add" ? "New Invoice" : "Edit Invoice"} size="xl">
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <Label>Patient *</Label>
            <Select value={f.patientId} onChange={(e) => set("patientId", e.target.value)}>
              <option value="">Select patient...</option>
              {patients.map((p: any) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </Select>
          </div>
          <div><Label>Date</Label><Input type="date" value={f.date} onChange={(e) => set("date", e.target.value)} /></div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <Label>Items</Label>
            <Button size="sm" variant="outline" onClick={addItem}>+ Add Item</Button>
          </div>
          <div className="space-y-2">
            {f.items.map((it: any, idx: number) => (
              <div key={idx} className="flex gap-2 items-center">
                <Select value={it.treatmentId} onChange={(e) => updateItem(idx, "treatmentId", e.target.value)} className="flex-1">
                  {treatments.map((t: any) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </Select>
                <Input type="number" value={it.qty} onChange={(e) => updateItem(idx, "qty", +e.target.value)} className="!w-20" />
                <Input type="number" value={it.price} onChange={(e) => updateItem(idx, "price", +e.target.value)} className="!w-32" />
                <div className="w-32 text-right text-sm font-medium">NPR {(it.qty * it.price).toLocaleString()}</div>
                {f.items.length > 1 && <button onClick={() => removeItem(idx)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"><IconTrash className="w-4 h-4" /></button>}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-3 gap-3 pt-3 border-t border-slate-200">
          <div><Label>Total</Label><Input value={`NPR ${total.toLocaleString()}`} readOnly className="bg-slate-50" /></div>
          <div><Label>Paid</Label><Input type="number" value={f.paid} onChange={(e) => set("paid", +e.target.value)} /></div>
          <div><Label>Method</Label>
            <Select value={f.method} onChange={(e) => set("method", e.target.value)}>
              {methods.map((m) => <option key={m}>{m}</option>)}
            </Select>
          </div>
        </div>
      </div>

      <div className="flex justify-end gap-2 mt-5">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => f.patientId && onSave(f)}>Save Invoice</Button>
      </div>
    </Modal>
  );
}

function Receipt({ invoice, patients, treatments }: any) {
  const p = patients.find((x: any) => x.id === invoice.patientId);
  return (
    <div className="space-y-4">
      <div className="text-center pb-4 border-b border-dashed border-slate-300">
        <div className="text-lg font-bold text-sky-700">Perfect Dental Care Center</div>
        <div className="text-xs text-slate-500">Lakeside Road, Pokhara-6, Nepal</div>
      </div>
      <div className="grid grid-cols-2 text-sm gap-2">
        <div><span className="text-slate-500">Invoice:</span> <span className="font-mono">#{invoice.id}</span></div>
        <div><span className="text-slate-500">Date:</span> {invoice.date}</div>
        <div className="col-span-2"><span className="text-slate-500">Patient:</span> {p?.name}</div>
      </div>
      <table className="w-full text-sm">
        <thead className="border-b border-slate-200">
          <tr className="text-xs text-slate-500 uppercase">
            <th className="text-left py-2">Service</th>
            <th className="text-right">Qty</th>
            <th className="text-right">Price</th>
            <th className="text-right">Total</th>
          </tr>
        </thead>
        <tbody>
          {invoice.items.map((it: any, i: number) => {
            const t = treatments.find((x: any) => x.id === it.treatmentId);
            return (
              <tr key={i} className="border-b border-slate-100">
                <td className="py-2">{t?.name}</td>
                <td className="text-right">{it.qty}</td>
                <td className="text-right">{it.price.toLocaleString()}</td>
                <td className="text-right font-medium">{(it.qty * it.price).toLocaleString()}</td>
              </tr>
            );
          })}
        </tbody>
        <tfoot>
          <tr><td colSpan={3} className="text-right py-2 font-medium">Total:</td><td className="text-right font-bold text-base">NPR {invoice.total.toLocaleString()}</td></tr>
          <tr><td colSpan={3} className="text-right py-1 text-emerald-700">Paid:</td><td className="text-right text-emerald-700">NPR {invoice.paid.toLocaleString()}</td></tr>
          <tr><td colSpan={3} className="text-right py-1 text-rose-700 font-medium">Balance:</td><td className="text-right text-rose-700 font-medium">NPR {(invoice.total - invoice.paid).toLocaleString()}</td></tr>
        </tfoot>
      </table>
      <div className="text-center pt-4 border-t border-dashed border-slate-300">
        <Badge color={invoice.status === "Paid" ? "emerald" : invoice.status === "Partial" ? "amber" : "rose"}>{invoice.status}</Badge>
        <div className="text-xs text-slate-500 mt-2">Thank you for choosing us!</div>
      </div>
      <Button onClick={() => window.print()} className="w-full justify-center"><IconDownload className="w-4 h-4" /> Print Receipt</Button>
    </div>
  );
}
