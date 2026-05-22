import React, { useState } from "react";
import GarageView from "./components/GarageView.tsx";
import WinnersView from "./components/WinnersView.tsx";

/**
 * Main application component managing top-level views and components integration
 */
export default function App(): React.JSX.Element {
  const [currentView, setCurrentView] = useState<"garage" | "winners">(
    "garage",
  );

  return (
    <div className="app-container">
      <header className="app-header">
        {/* Neon Glow Cyberpunk Banner */}
        <div className="logo-container">
          <h1 style={{ margin: 0, fontSize: "2.5rem" }}>Async Race</h1>
        </div>

        <nav className="app-navigation">
          <button
            type="button"
            className={`nav-button ${currentView === "garage" ? "active" : ""}`}
            onClick={() => setCurrentView("garage")}
          >
            Garage
          </button>
          <button
            type="button"
            className={`nav-button ${currentView === "winners" ? "active" : ""}`}
            onClick={() => setCurrentView("winners")}
          >
            Winners
          </button>
        </nav>
      </header>

      <main className="app-main-content">
        {currentView === "garage" ? <GarageView /> : <WinnersView />}
      </main>
    </div>
  );
}
