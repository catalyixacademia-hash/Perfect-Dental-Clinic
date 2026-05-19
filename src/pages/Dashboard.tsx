import { useStore } from "../store";
import { Badge, Card } from "../components/UI";
import {
  IconAlert,
  IconCalendar,
  IconMoney,
  IconReceipt,
  IconUsers,
} from "../components/Icon";

const statusColor: any = {
  Scheduled: "sky", Confirmed: "blue", "In Progress": "violet",
  Completed: "emerald", Cancelled: "slate", "No-show": "rose",
};

export default function Dashboard() {
  const { appointments, patients, invoices, treatments, dentists, inventory } = useStore();
  const today = new Date().toISOString().slice(0, 10);
  const month = today.slice(0, 7);

  const todays = appointments.filter((a) => a.date === today);
  const monthRevenue = invoices
    .filter((i) => i.date.startsWith(month))
    .reduce((s, i) => s + i.paid, 0);
  const pendingTreatments = appointments.filter((a) =>
    ["Scheduled", "Confirmed", "In Progress"].includes(a.status)
  ).length;
  const noShows = appointments.filter((a) => a.status === "No-show").length;
  const lowStock = inventory.filter((i) => i.stock <= i.minStock);

  // 7-day appointments trend
  const trend: { day: string; count: number }[] = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const ds = d.toISOString().slice(0, 10);
    trend.push({
      day: d.toLocaleDateString("en-US", { weekday: "short" }),
      count: appointments.filter((a) => a.date === ds).length,
    });
  }
  const maxCount = Math.max(...trend.map((t) => t.count), 1);

  // popular treatments
  const treatCount: Record<string, number> = {};
  appointments.forEach((a) => (treatCount[a.treatmentId] = (treatCount[a.treatmentId] || 0) + 1));
  const popular = Object.entries(treatCount)
    .map(([id, count]) => ({ t: treatments.find((tr) => tr.id === id), count }))
    .filter((x) => x.t)
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);
  const maxPop = popular[0]?.count || 1;

  const stats = [
    { label: "Today's Appointments", value: todays.length, icon: <IconCalendar className="w-5 h-5" />, color: "from-sky-500 to-blue-600", trend: "+12%" },
    { label: "Total Patients", value: patients.length, icon: <IconUsers className="w-5 h-5" />, color: "from-emerald-500 to-teal-600", trend: "+8%" },
    { label: "Revenue (This Month)", value: "NPR " + monthRevenue.toLocaleString(), icon: <IconMoney className="w-5 h-5" />, color: "from-violet-500 to-purple-600", trend: "+24%" },
    { label: "Pending Treatments", value: pendingTreatments, icon: <IconReceipt className="w-5 h-5" />, color: "from-amber-500 to-orange-600", trend: noShows + " no-shows" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
        <p className="text-sm text-slate-500 mt-1">Welcome back! Here's what's happening at your clinic today.</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => (
          <Card key={s.label} className="p-5">
            <div className="flex items-start justify-between">
              <div>
                <div className="text-xs font-medium text-slate-500">{s.label}</div>
                <div className="text-2xl font-bold text-slate-800 mt-2">{s.value}</div>
                <div className="text-[11px] text-emerald-600 font-medium mt-2">{s.trend}</div>
              </div>
              <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${s.color} text-white flex items-center justify-center shadow-md`}>
                {s.icon}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Trend chart */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-semibold text-slate-800">Appointments Trend</h3>
              <p className="text-xs text-slate-500 mt-0.5">Last 7 days</p>
            </div>
            <Badge color="sky">Weekly</Badge>
          </div>
          <div className="flex items-end justify-between gap-2 h-48 px-2">
            {trend.map((t, i) => (
              <div key={i} className="flex-1 flex flex-col items-center gap-2">
                <div className="text-xs font-semibold text-slate-700">{t.count}</div>
                <div
                  className="w-full bg-gradient-to-t from-sky-500 to-sky-300 rounded-t-md transition-all hover:from-sky-600"
                  style={{ height: `${(t.count / maxCount) * 100}%`, minHeight: 4 }}
                />
                <div className="text-[11px] text-slate-500 font-medium">{t.day}</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Popular treatments */}
        <Card className="p-5">
          <h3 className="font-semibold text-slate-800 mb-1">Popular Treatments</h3>
          <p className="text-xs text-slate-500 mb-4">Top services performed</p>
          <div className="space-y-3">
            {popular.map(({ t, count }) => (
              <div key={t!.id}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-medium text-slate-700 truncate pr-2">{t!.name}</span>
                  <span className="text-slate-500">{count}</span>
                </div>
                <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 to-emerald-600 rounded-full transition-all"
                    style={{ width: `${(count / maxPop) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Today's appointments */}
        <Card className="lg:col-span-2 p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-semibold text-slate-800">Today's Schedule</h3>
              <p className="text-xs text-slate-500 mt-0.5">{todays.length} appointments today</p>
            </div>
          </div>
          {todays.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-8">No appointments today.</p>
          ) : (
            <div className="space-y-2">
              {todays
                .sort((a, b) => a.time.localeCompare(b.time))
                .map((a) => {
                  const p = patients.find((x) => x.id === a.patientId);
                  const d = dentists.find((x) => x.id === a.dentistId);
                  const t = treatments.find((x) => x.id === a.treatmentId);
                  return (
                    <div key={a.id} className="flex items-center gap-4 p-3 rounded-lg border border-slate-200 hover:bg-slate-50 transition">
                      <div className="text-center min-w-[60px]">
                        <div className="text-base font-bold text-sky-600">{a.time}</div>
                        <div className="text-[10px] text-slate-400">{a.duration} min</div>
                      </div>
                      <div className="h-10 w-10 rounded-full bg-gradient-to-br from-sky-400 to-violet-500 text-white flex items-center justify-center text-sm font-semibold">
                        {p?.name.split(" ").map((n) => n[0]).slice(0, 2).join("")}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-medium text-sm text-slate-800 truncate">{p?.name}</div>
                        <div className="text-xs text-slate-500 truncate">{t?.name} • {d?.name}</div>
                      </div>
                      <Badge color={statusColor[a.status]}>{a.status}</Badge>
                    </div>
                  );
                })}
            </div>
          )}
        </Card>

        {/* Low stock */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800">Low Stock Alerts</h3>
            {lowStock.length > 0 && <IconAlert className="w-5 h-5 text-amber-500" />}
          </div>
          {lowStock.length === 0 ? (
            <p className="text-sm text-emerald-600 text-center py-6">✓ All items stocked</p>
          ) : (
            <div className="space-y-2.5">
              {lowStock.map((i) => (
                <div key={i.id} className="flex justify-between items-center p-2.5 rounded-lg bg-amber-50 border border-amber-100">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-800 truncate">{i.name}</div>
                    <div className="text-xs text-slate-500">Min: {i.minStock} {i.unit}</div>
                  </div>
                  <Badge color="amber">{i.stock} left</Badge>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
