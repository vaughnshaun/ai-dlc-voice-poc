import { useEffect, useState } from "react";
import { AnalysisPage } from "./features/analysis/AnalysisPage.js";
import { GenerationPage } from "./features/generation/GenerationPage.js";

type AppView = "generation" | "analysis";

function getViewFromHash(): AppView {
  return window.location.hash === "#analysis" ? "analysis" : "generation";
}

export default function App(): JSX.Element {
  const [view, setView] = useState<AppView>(() => getViewFromHash());

  useEffect(() => {
    const onHashChange = () => setView(getViewFromHash());
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, []);

  return (
    <div className="app-shell">
      <header className="app-header">
        <div>
          <p className="eyebrow">Voice Metrics V1</p>
          <h1>Provider-backed conversation generation and analysis</h1>
        </div>
        <nav className="app-nav" aria-label="Primary">
          <a
            className={view === "generation" ? "nav-link active" : "nav-link"}
            href="#generation"
          >
            Generate
          </a>
          <a
            className={view === "analysis" ? "nav-link active" : "nav-link"}
            href="#analysis"
          >
            Analyze
          </a>
        </nav>
      </header>
      <main className="page-shell">
        {view === "generation" ? <GenerationPage /> : <AnalysisPage />}
      </main>
    </div>
  );
}
