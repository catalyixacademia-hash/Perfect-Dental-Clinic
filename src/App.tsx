import { useState } from "react";
import { StoreProvider } from "./store";
import { Layout, type PageKey } from "./components/Layout";
import Dashboard from "./pages/Dashboard";
import Appointments from "./pages/Appointments";
import Patients from "./pages/Patients";
import Staff from "./pages/Staff";
import Treatments from "./pages/Treatments";
import Billing from "./pages/Billing";
import Inventory from "./pages/Inventory";
import Reports from "./pages/Reports";
import Settings from "./pages/Settings";
import Website from "./pages/Website";
import Specs from "./pages/Specs";

const pages: Record<PageKey, React.FC> = {
  dashboard: Dashboard,
  appointments: Appointments,
  patients: Patients,
  staff: Staff,
  treatments: Treatments,
  billing: Billing,
  inventory: Inventory,
  reports: Reports,
  settings: Settings,
};

function AppContent() {
  // Start directly on the main website for Option A
  const [mode, setMode] = useState<"specs" | "website" | "admin">("website");
  const [page, setPage] = useState<PageKey>("dashboard");

  if (mode === "specs") {
    return <Specs onLaunchDemo={(target) => setMode(target)} />;
  }

  if (mode === "website") {
    return <Website onSwitchToAdmin={() => setMode("admin")} onSwitchToSpecs={() => setMode("specs")} />;
  }

  const Page = pages[page];
  return (
    <Layout
      page={page}
      setPage={setPage}
      onSwitchToWebsite={() => setMode("website")}
      onSwitchToSpecs={() => setMode("specs")}
    >
      <Page />
    </Layout>
  );
}

function App() {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
}

export default App;
