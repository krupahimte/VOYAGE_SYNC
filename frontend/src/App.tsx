import { useEffect, useState } from "react";
import Layout from "./components/Layout";
import TripPlanner from "./components/TripPlanner";
import { getHealth } from "./lib/tripsApi";

export default function App() {
  const [engineMode, setEngineMode] = useState<string | null>(null);

  useEffect(() => {
    getHealth()
      .then((h) => setEngineMode(h.mode ?? "mock"))
      .catch(() => setEngineMode(null));
  }, []);

  return (
    <Layout engineMode={engineMode}>
      <TripPlanner engineMode={engineMode} onEngineReachable={() => setEngineMode((m) => m ?? "mock")} />
    </Layout>
  );
}
