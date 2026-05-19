import { useMemo, useState } from "react";
import { useStore, uid } from "../store";
import { Badge, Button, Card, Confirm, EmptyState, Input, Label, Modal, Select } from "../components/UI";
import { IconAlert, IconBox, IconEdit, IconPlus, IconTrash } from "../components/Icon";
import type { InventoryItem } from "../types";

const empty: Omit<InventoryItem, "id" | "updatedAt"> = {
  name: "", category: "Consumable", unit: "pcs", stock: 0, minStock: 10, pricePerUnit: 0, supplier: "",
};

const CATS = ["Consumable", "Material", "Tool", "Medicine", "Imaging", "Other"];

export default function Inventory() {
  const { inventory, setState, log } = useStore();
  const [cat, setCat] = useState("all");
  const [q, setQ] = useState("");
  const [lowOnly, setLowOnly] = useState(false);
  const [modal, setModal] = useState<{ mode: "add" | "edit"; data: any } | null>(null);
  const [confirmId, setConfirmId] = useState<string | null>(null);

  const filtered = useMemo(() =>
    inventory
      .filter((i) => cat === "all" || i.category === cat)
      .filter((i) => !q || i.name.toLowerCase().includes(q.toLowerCase()))
      .filter((i) => !lowOnly || i.stock <= i.minStock),
  [inventory, cat, q, lowOnly]);

  const lowCount = inventory.filter((i) => i.stock <= i.minStock).length;
  const totalValue = inventory.reduce((s, i) => s + i.stock * i.pricePerUnit, 0);

  const save = (form: any) => {
    if (modal?.mode === "add") {
      const n: InventoryItem = { ...form, id: uid("v"), updatedAt: new Date().toISOString().slice(0, 10) };
      setState((s) => ({ ...s, inventory: [n, ...s.inventory] }));
      log("Added inventory item", form.name);
    } else {
      setState((s) => ({ ...s, inventory: s.inventory.map((i) => i.id === modal!.data.id ? { ...i, ...form, updatedAt: new Date().toISOString().slice(0, 10) } : i) }));
      log("Updated inventory item", form.name);
    }
    setModal(null);
  };
  const del = (id: string) => {
    const i = inventory.find((x) => x.id === id);
    setState((s) => ({ ...s, inventory: s.inventory.filter((x) => x.id !== id) }));
    log("Deleted inventory item", i?.name || id);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Inventory & Supplies</h1>
          <p className="text-sm text-slate-500 mt-1">{inventory.length} items • {lowCount} low stock</p>
        </div>
        <Button onClick={() => setModal({ mode: "add", data: empty })}><IconPlus className="w-4 h-4" /> Add Item</Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">Total Items</div>
          <div className="text-2xl font-bold text-slate-800 mt-1">{inventory.length}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">Inventory Value</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">NPR {totalValue.toLocaleString()}</div>
        </Card>
        <Card className="p-5 cursor-pointer hover:bg-amber-50" onClick={() => setLowOnly(!lowOnly)}>
          <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
            <IconAlert className="w-4 h-4 text-amber-500" /> Low Stock Alerts
          </div>
          <div className="text-2xl font-bold text-amber-600 mt-1">{lowCount}</div>
          <div className="text-xs text-amber-600 mt-1">{lowOnly ? "Showing low stock only" : "Click to filter"}</div>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap gap-3">
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search items..." className="flex-1 min-w-[200px]" />
          <Select value={cat} onChange={(e) => setCat(e.target.value)} className="!w-auto min-w-[140px]">
            <option value="all">All Categories</option>
            {CATS.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </div>
      </Card>

      <Card>
        {filtered.length === 0 ? (
          <EmptyState title="No items" icon={<IconBox className="w-6 h-6" />} />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500 uppercase">
                <tr>
                  <th className="text-left px-4 py-3">Item</th>
                  <th className="text-left px-4 py-3">Category</th>
                  <th className="text-right px-4 py-3">Stock</th>
                  <th className="text-right px-4 py-3">Min</th>
                  <th className="text-right px-4 py-3">Price/Unit</th>
                  <th className="text-left px-4 py-3">Supplier</th>
                  <th className="text-right px-4 py-3">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((i) => {
                  const low = i.stock <= i.minStock;
                  return (
                    <tr key={i.id} className={`hover:bg-slate-50 ${low ? "bg-amber-50/40" : ""}`}>
                      <td className="px-4 py-3">
                        <div className="font-medium text-slate-800">{i.name}</div>
                        <div className="text-xs text-slate-500">Updated {i.updatedAt}</div>
                      </td>
                      <td className="px-4 py-3"><Badge color="slate">{i.category}</Badge></td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {low && <IconAlert className="w-3.5 h-3.5 text-amber-500" />}
                          <span className={`font-medium ${low ? "text-amber-700" : "text-slate-700"}`}>{i.stock} {i.unit}</span>
                        </div>
                      </td>
                      <td className="px-4 py-3 text-right text-slate-500">{i.minStock}</td>
                      <td className="px-4 py-3 text-right">NPR {i.pricePerUnit.toLocaleString()}</td>
                      <td className="px-4 py-3 text-slate-600 text-xs">{i.supplier || "—"}</td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex gap-1">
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

      {modal && (
        <Modal open onClose={() => setModal(null)} title={modal.mode === "add" ? "Add Item" : "Edit Item"} size="md">
          <ItemForm initial={modal.data} onSave={save} onClose={() => setModal(null)} />
        </Modal>
      )}
      <Confirm open={!!confirmId} onClose={() => setConfirmId(null)} onConfirm={() => confirmId && del(confirmId)} title="Delete Item" message="Are you sure?" />
    </div>
  );
}

function ItemForm({ initial, onSave, onClose }: any) {
  const [f, setF] = useState(initial);
  const set = (k: string, v: any) => setF((x: any) => ({ ...x, [k]: v }));
  return (
    <>
      <div className="grid grid-cols-2 gap-3">
        <div className="col-span-2"><Label>Item Name *</Label><Input value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
        <div><Label>Category</Label>
          <Select value={f.category} onChange={(e) => set("category", e.target.value)}>
            {CATS.map((c) => <option key={c}>{c}</option>)}
          </Select>
        </div>
        <div><Label>Unit</Label><Input value={f.unit} onChange={(e) => set("unit", e.target.value)} placeholder="pcs, box, vial..." /></div>
        <div><Label>Stock</Label><Input type="number" value={f.stock} onChange={(e) => set("stock", +e.target.value)} /></div>
        <div><Label>Min Stock</Label><Input type="number" value={f.minStock} onChange={(e) => set("minStock", +e.target.value)} /></div>
        <div className="col-span-2"><Label>Price per Unit (NPR)</Label><Input type="number" value={f.pricePerUnit} onChange={(e) => set("pricePerUnit", +e.target.value)} /></div>
        <div className="col-span-2"><Label>Supplier</Label><Input value={f.supplier} onChange={(e) => set("supplier", e.target.value)} /></div>
      </div>
      <div className="flex justify-end gap-2 mt-5">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button onClick={() => f.name && onSave(f)}>Save</Button>
      </div>
    </>
  );
}
