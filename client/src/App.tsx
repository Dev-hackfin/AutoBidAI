import { useEffect, useMemo, useState } from "react";

type BootstrapData = {
  appName: string;
  modules: string[];
  metrics: Record<string, number>;
  endpoints: string[];
};

type Category = { id: string; name: string; color: string; active: boolean };
type MenuItem = { id: string; name: string; price: string; prepMinutes: number; available: boolean };
type Customer = { id: string; name: string; phone: string; tier: string; loyaltyPoints: number };
type Order = { id: string; type: string; status: string; total: string; createdAt: string };
type Reservation = { id: string; customerName: string; guests: number; status: string; reservationAt: string };
type Staff = { id: string; name: string; role: string; shift: string };
type Task = { id: string; title: string; assignee: string | null; priority: string; completed: boolean };

type Dataset = {
  categories: Category[];
  menuItems: MenuItem[];
  customers: Customer[];
  orders: Order[];
  reservations: Reservation[];
  staff: Staff[];
  tasks: Task[];
};

const endpointMap = {
  categories: "/api/menu/categories",
  menuItems: "/api/menu/items",
  customers: "/api/customers",
  orders: "/api/orders",
  reservations: "/api/reservations",
  staff: "/api/staff",
  tasks: "/api/tasks",
} as const;

const initialData: Dataset = {
  categories: [],
  menuItems: [],
  customers: [],
  orders: [],
  reservations: [],
  staff: [],
  tasks: [],
};

export default function App() {
  const [bootstrap, setBootstrap] = useState<BootstrapData | null>(null);
  const [datasets, setDatasets] = useState<Dataset>(initialData);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = async () => {
    setBusy(true);
    setError(null);
    try {
      const [boot, categories, menuItems, customers, orders, reservations, staff, tasks] = await Promise.all([
        fetch("/api/bootstrap").then((r) => r.json()),
        fetch(endpointMap.categories).then((r) => r.json()),
        fetch(endpointMap.menuItems).then((r) => r.json()),
        fetch(endpointMap.customers).then((r) => r.json()),
        fetch(endpointMap.orders).then((r) => r.json()),
        fetch(endpointMap.reservations).then((r) => r.json()),
        fetch(endpointMap.staff).then((r) => r.json()),
        fetch(endpointMap.tasks).then((r) => r.json()),
      ]);
      setBootstrap(boot);
      setDatasets({ categories, menuItems, customers, orders, reservations, staff, tasks });
    } catch {
      setError("Unable to load backend data. Ensure server is running.");
    } finally {
      setBusy(false);
    }
  };

  useEffect(() => { void load(); }, []);

  const totals = useMemo(() => {
    const revenue = datasets.orders.reduce((sum, order) => sum + Number(order.total ?? 0), 0);
    return {
      revenue: revenue.toFixed(2),
      pendingOrders: datasets.orders.filter((o) => o.status === "pending").length,
      openTasks: datasets.tasks.filter((t) => !t.completed).length,
    };
  }, [datasets]);

  const quickSeed = async () => {
    setBusy(true);
    await fetch("/api/bootstrap/seed", { method: "POST" });
    await load();
  };

  const addCategory = async () => {
    await fetch(endpointMap.categories, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ name: `Category ${Date.now().toString().slice(-4)}`, color: "#f59e0b", active: true }),
    });
    await load();
  };

  const addTask = async () => {
    await fetch(endpointMap.tasks, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ title: "Quick floor inspection", assignee: "Supervisor", priority: "medium", completed: false }),
    });
    await load();
  };

  return (
    <main className="min-h-screen bg-slate-950 text-slate-100 p-6 md:p-10">
      <div className="mx-auto max-w-7xl space-y-8">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold">{bootstrap?.appName ?? "Restaurant ERP"}</h1>
            <p className="text-slate-300 mt-2">Complete full-stack console with live APIs, database-backed models, and operational module previews.</p>
          </div>
          <div className="flex gap-2">
            <button onClick={quickSeed} className="px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500">Seed Demo Data</button>
            <button onClick={load} className="px-4 py-2 rounded-lg border border-slate-600 hover:bg-slate-800">Refresh</button>
          </div>
        </header>

        {error && <p className="text-rose-400">{error}</p>}
        {busy && <p className="text-slate-300">Syncing data...</p>}

        <section className="grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Object.entries(bootstrap?.metrics ?? {}).map(([key, value]) => (
            <article key={key} className="rounded-xl border border-slate-700 bg-slate-900 p-4">
              <p className="text-slate-400 text-sm capitalize">{key}</p>
              <p className="text-2xl font-semibold">{value}</p>
            </article>
          ))}
          <article className="rounded-xl border border-emerald-700 bg-emerald-900/30 p-4">
            <p className="text-emerald-300 text-sm">Revenue (from orders)</p>
            <p className="text-2xl font-semibold">${totals.revenue}</p>
          </article>
          <article className="rounded-xl border border-amber-700 bg-amber-900/30 p-4">
            <p className="text-amber-300 text-sm">Pending Orders</p>
            <p className="text-2xl font-semibold">{totals.pendingOrders}</p>
          </article>
          <article className="rounded-xl border border-violet-700 bg-violet-900/30 p-4">
            <p className="text-violet-300 text-sm">Open Tasks</p>
            <p className="text-2xl font-semibold">{totals.openTasks}</p>
          </article>
        </section>

        <section className="grid lg:grid-cols-3 gap-5">
          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Menu Categories</h2>
              <button onClick={addCategory} className="text-sm px-3 py-1 rounded-md bg-amber-600 hover:bg-amber-500">+ Add</button>
            </div>
            <div className="space-y-2 text-sm">
              {datasets.categories.slice(0, 8).map((item) => (
                <div key={item.id} className="flex justify-between border-b border-slate-800 pb-1">
                  <span>{item.name}</span>
                  <span className="text-slate-400">{item.active ? "Active" : "Inactive"}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <h2 className="text-lg font-semibold mb-3">Recent Orders</h2>
            <div className="space-y-2 text-sm">
              {datasets.orders.slice(0, 8).map((order) => (
                <div key={order.id} className="flex justify-between border-b border-slate-800 pb-1">
                  <span>{order.type}</span>
                  <span>{order.status} · ${order.total}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-xl border border-slate-700 bg-slate-900 p-4">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-lg font-semibold">Task Queue</h2>
              <button onClick={addTask} className="text-sm px-3 py-1 rounded-md bg-violet-600 hover:bg-violet-500">+ Task</button>
            </div>
            <div className="space-y-2 text-sm">
              {datasets.tasks.slice(0, 8).map((task) => (
                <div key={task.id} className="flex justify-between border-b border-slate-800 pb-1">
                  <span>{task.title}</span>
                  <span className="text-slate-400">{task.priority}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">Enterprise Modules</h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-3">
            {(bootstrap?.modules ?? []).map((module) => (
              <div key={module} className="rounded-lg border border-slate-700 bg-slate-900 p-3">{module}</div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">API Coverage</h2>
          <div className="flex flex-wrap gap-2 text-sm">
            {(bootstrap?.endpoints ?? []).map((endpoint) => (
              <span key={endpoint} className="px-3 py-1 rounded-full bg-slate-800 border border-slate-700">{endpoint}</span>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
