import { useState } from "react";
import { useStore } from "../store";
import { Badge, Button, Card, Input, Label, Select, Textarea } from "../components/UI";

export default function Settings() {
  const { settings, setState, users, auditLogs, reset, log } = useStore();
  const [f, setF] = useState(settings);
  const [saved, setSaved] = useState(false);

  const set = (k: string, v: any) => setF((x) => ({ ...x, [k]: v }));
  const save = () => {
    setState((s) => ({ ...s, settings: f }));
    log("Updated clinic settings", "Settings");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
        <p className="text-sm text-slate-500 mt-1">Manage clinic information, users, and system configurations</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card className="lg:col-span-2 p-5">
          <h3 className="font-semibold text-slate-800 mb-4">Clinic Information</h3>
          <div className="grid grid-cols-2 gap-3">
            <div className="col-span-2"><Label>Clinic Name</Label><Input value={f.name} onChange={(e) => set("name", e.target.value)} /></div>
            <div className="col-span-2"><Label>Address</Label><Textarea rows={2} value={f.address} onChange={(e) => set("address", e.target.value)} /></div>
            <div><Label>Phone</Label><Input value={f.phone} onChange={(e) => set("phone", e.target.value)} /></div>
            <div><Label>Email</Label><Input type="email" value={f.email} onChange={(e) => set("email", e.target.value)} /></div>
            <div className="col-span-2"><Label>Working Hours</Label><Input value={f.hours} onChange={(e) => set("hours", e.target.value)} /></div>
            <div><Label>Currency</Label><Input value={f.currency} onChange={(e) => set("currency", e.target.value)} /></div>
            <div><Label>Language</Label>
              <Select value={f.language} onChange={(e) => set("language", e.target.value as any)}>
                <option value="en">English</option>
                <option value="ne">नेपाली (Nepali)</option>
              </Select>
            </div>
          </div>
          <div className="flex items-center gap-3 mt-5">
            <Button onClick={save}>Save Changes</Button>
            {saved && <span className="text-sm text-emerald-600 font-medium">✓ Settings saved</span>}
          </div>
        </Card>

        <div className="space-y-5">
          <Card className="p-5">
            <h3 className="font-semibold text-slate-800 mb-3">Integrations</h3>
            <div className="space-y-2.5">
              {[
                { name: "Google Calendar", status: "Connected", color: "emerald" as const },
                { name: "WhatsApp Business", status: "Connect", color: "slate" as const },
                { name: "SMS (Twilio)", status: "Connected", color: "emerald" as const },
                { name: "Khalti Payment", status: "Connect", color: "slate" as const },
                { name: "eSewa Payment", status: "Connect", color: "slate" as const },
              ].map((i) => (
                <div key={i.name} className="flex justify-between items-center p-2.5 rounded-lg bg-slate-50">
                  <span className="text-sm font-medium text-slate-700">{i.name}</span>
                  <Badge color={i.color}>{i.status}</Badge>
                </div>
              ))}
            </div>
          </Card>

          <Card className="p-5">
            <h3 className="font-semibold text-slate-800 mb-3">Data Management</h3>
            <div className="space-y-2">
              <Button variant="outline" className="w-full justify-center">Backup Database</Button>
              <Button variant="outline" className="w-full justify-center">Export All Data</Button>
              <Button variant="danger" className="w-full justify-center" onClick={() => { if (confirm("Reset all data to defaults? This cannot be undone.")) reset(); }}>Reset Demo Data</Button>
            </div>
          </Card>
        </div>
      </div>

      <Card className="p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Users & Roles</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="text-left py-2">User</th>
                <th className="text-left py-2">Email</th>
                <th className="text-left py-2">Role</th>
                <th className="text-left py-2">Permissions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3">
                    <div className="flex items-center gap-2">
                      <div className="h-8 w-8 rounded-full bg-gradient-to-br from-sky-400 to-violet-500 text-white flex items-center justify-center text-xs font-semibold">
                        {u.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                      </div>
                      <span className="font-medium text-slate-800">{u.name}</span>
                    </div>
                  </td>
                  <td className="py-3 text-slate-600">{u.email}</td>
                  <td className="py-3">
                    <Badge color={u.role === "super_admin" ? "violet" : u.role === "dentist" ? "sky" : "emerald"}>
                      {u.role.replace("_", " ")}
                    </Badge>
                  </td>
                  <td className="py-3 text-xs text-slate-500">
                    {u.role === "super_admin" ? "Full access" : u.role === "dentist" ? "Patients (R/W limited)" : "Appointments, Patients, Billing"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-5">
        <h3 className="font-semibold text-slate-800 mb-3">Audit Log <span className="text-xs font-normal text-slate-500">(recent activity)</span></h3>
        <div className="space-y-1.5 max-h-80 overflow-y-auto">
          {auditLogs.length === 0 && <p className="text-sm text-slate-500">No activity yet.</p>}
          {auditLogs.slice(0, 30).map((l) => (
            <div key={l.id} className="flex items-start gap-3 p-2.5 rounded-lg hover:bg-slate-50 text-sm">
              <div className="h-2 w-2 rounded-full bg-sky-500 mt-1.5" />
              <div className="flex-1 min-w-0">
                <div className="text-slate-700"><span className="font-medium">{l.user}</span> {l.action.toLowerCase()} <span className="text-slate-500">— {l.entity}</span></div>
                <div className="text-[11px] text-slate-400">{new Date(l.at).toLocaleString()}</div>
              </div>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
