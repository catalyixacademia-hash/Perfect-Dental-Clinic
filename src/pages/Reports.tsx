import { useMemo, useState } from "react";
import { useStore } from "../store";
import { Badge, Button, Card, Select } from "../components/UI";
import { IconChart, IconDownload } from "../components/Icon";

export default function Reports() {
  const { appointments, invoices, patients, dentists, treatments } = useStore();
  const [range, setRange] = useState("30");

  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - parseInt(range));
  const cutoffStr = cutoff.toISOString().slice(0, 10);

  const periodAppts = appointments.filter((a) => a.date >= cutoffStr);
  const periodInvoices = invoices.filter((i) => i.date >= cutoffStr);

  const data = useMemo(() => {
    const revenue = periodInvoices.reduce((s, i) => s + i.paid, 0);
    const completed = periodAppts.filter((a) => a.status === "Completed").length;
    const noShows = periodAppts.filter((a) => a.status === "No-show").length;
    const total = periodAppts.length;
    const noShowRate = total ? Math.round((noShows / total) * 100) : 0;
    const completionRate = total ? Math.round((completed / total) * 100) : 0;
    const newPatients = patients.filter((p) => p.registeredAt >= cutoffStr).length;

    // dentist performance
    const dStats = dentists.map((d) => {
      const ds = periodAppts.filter((a) => a.dentistId === d.id);
      const dRev = ds
        .filter((a) => a.status === "Completed")
        .reduce((s, a) => {
          const inv = invoices.find((i) => i.appointmentId === a.id);
          const t = treatments.find((tr) => tr.id === a.treatmentId);
          return s + (inv?.paid || 0) + (inv ? 0 : t?.price || 0);
        }, 0);
      return { name: d.name, total: ds.length, revenue: dRev };
    });

    // gender distribution
    const genderDist = ["Male", "Female", "Other"].map((g) => ({
      name: g, count: patients.filter((p) => p.gender === g).length,
    }));

    // revenue by treatment category
    const catRev: Record<string, number> = {};
    periodInvoices.forEach((inv) => {
      inv.items.forEach((it) => {
        const t = treatments.find((tr) => tr.id === it.treatmentId);
        if (t) catRev[t.category] = (catRev[t.category] || 0) + it.qty * it.price;
      });
    });

    return { revenue, completed, noShows, total, noShowRate, completionRate, newPatients, dStats, genderDist, catRev };
  }, [periodAppts, periodInvoices, patients, dentists, treatments, invoices, cutoffStr]);

  const exportReport = () => {
    const lines = [
      `Report: Last ${range} days`,
      `Generated: ${new Date().toLocaleString()}`,
      ``,
      `KPIs`,
      `Revenue,NPR ${data.revenue}`,
      `Appointments,${data.total}`,
      `Completed,${data.completed}`,
      `No-shows,${data.noShows}`,
      `New Patients,${data.newPatients}`,
      ``,
      `Dentist Performance`,
      `Name,Appointments,Revenue`,
      ...data.dStats.map((d) => `${d.name},${d.total},${d.revenue}`),
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = `report-${range}d.csv`; a.click();
    URL.revokeObjectURL(url);
  };

  const maxRev = Math.max(...Object.values(data.catRev), 1);
  const maxDRev = Math.max(...data.dStats.map((d) => d.revenue), 1);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Reports & Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">Insights into clinic performance</p>
        </div>
        <div className="flex gap-2">
          <Select value={range} onChange={(e) => setRange(e.target.value)} className="!w-auto">
            <option value="7">Last 7 days</option>
            <option value="30">Last 30 days</option>
            <option value="90">Last 90 days</option>
            <option value="365">Last 1 year</option>
          </Select>
          <Button onClick={exportReport}><IconDownload className="w-4 h-4" /> Export</Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">Total Revenue</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">NPR {data.revenue.toLocaleString()}</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">Appointments</div>
          <div className="text-2xl font-bold text-sky-600 mt-1">{data.total}</div>
          <div className="text-xs text-slate-500 mt-1">{data.completionRate}% completed</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">No-show Rate</div>
          <div className="text-2xl font-bold text-rose-600 mt-1">{data.noShowRate}%</div>
          <div className="text-xs text-slate-500 mt-1">{data.noShows} no-shows</div>
        </Card>
        <Card className="p-5">
          <div className="text-xs text-slate-500 font-medium">New Patients</div>
          <div className="text-2xl font-bold text-violet-600 mt-1">{data.newPatients}</div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card className="p-5">
          <h3 className="font-semibold text-slate-800 mb-1">Revenue by Category</h3>
          <p className="text-xs text-slate-500 mb-4">Distribution by treatment type</p>
          <div className="space-y-3">
            {Object.entries(data.catRev).length === 0 && <p className="text-sm text-slate-500">No revenue data for selected period.</p>}
            {Object.entries(data.catRev).sort((a, b) => b[1] - a[1]).map(([cat, rev]) => (
              <div key={cat}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700">{cat}</span>
                  <span className="text-slate-500">NPR {rev.toLocaleString()}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full" style={{ width: `${(rev / maxRev) * 100}%` }} />
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="p-5">
          <h3 className="font-semibold text-slate-800 mb-1">Patient Demographics</h3>
          <p className="text-xs text-slate-500 mb-4">By gender</p>
          <div className="flex items-center justify-around py-4">
            {data.genderDist.map((g) => {
              const pct = patients.length ? Math.round((g.count / patients.length) * 100) : 0;
              const color = g.name === "Male" ? "text-sky-600 bg-sky-100" : g.name === "Female" ? "text-rose-600 bg-rose-100" : "text-violet-600 bg-violet-100";
              return (
                <div key={g.name} className="text-center">
                  <div className={`w-24 h-24 rounded-full ${color} flex items-center justify-center text-2xl font-bold mx-auto`}>{pct}%</div>
                  <div className="font-medium text-slate-700 mt-2">{g.name}</div>
                  <div className="text-xs text-slate-500">{g.count} patients</div>
                </div>
              );
            })}
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <h3 className="font-semibold text-slate-800 mb-1">Dentist Performance</h3>
        <p className="text-xs text-slate-500 mb-4">Last {range} days</p>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-xs text-slate-500 uppercase border-b border-slate-200">
              <tr>
                <th className="text-left py-2">Dentist</th>
                <th className="text-right py-2">Appointments</th>
                <th className="text-right py-2">Revenue Generated</th>
                <th className="text-left py-2 pl-4">Performance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.dStats.map((d) => (
                <tr key={d.name}>
                  <td className="py-3 font-medium text-slate-800">{d.name}</td>
                  <td className="py-3 text-right"><Badge color="sky">{d.total}</Badge></td>
                  <td className="py-3 text-right text-emerald-700 font-medium">NPR {d.revenue.toLocaleString()}</td>
                  <td className="py-3 pl-4">
                    <div className="h-2 bg-slate-100 rounded-full overflow-hidden max-w-xs">
                      <div className="h-full bg-gradient-to-r from-sky-400 to-violet-500" style={{ width: `${(d.revenue / maxDRev) * 100}%` }} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card className="p-8 text-center bg-gradient-to-br from-sky-50 to-emerald-50 border-sky-200">
        <IconChart className="w-10 h-10 text-sky-600 mx-auto mb-2" />
        <h3 className="font-semibold text-slate-800">Need more detailed reports?</h3>
        <p className="text-sm text-slate-600 mt-1">Export full CSV or generate custom PDF reports for accounting & compliance.</p>
      </Card>
    </div>
  );
}
