import { useState } from "react";
import "./App.css";
import TitleBar from "./components/TitleBar";
import RecentProjects from "./components/RecentProjects";
import QuickTools from "./components/QuickTools";
import VideoTrimmer from "./components/VideoTrimmer";

function App() {
  const [currentView, setCurrentView] = useState<"home" | "trimmer">("home");

  return (
    <div className="app-container">
      <TitleBar />
      <main className="main-content">
        {currentView === "home" ? (
          <div className="split-view">
            <div className="left-panel">
              <RecentProjects />
            </div>
            <div className="right-panel">
              <QuickTools
                onSelectTool={(id) => {
                  if (id === "trimmer") setCurrentView("trimmer");
                }}
              />
            </div>
          </div>
        ) : (
          <VideoTrimmer onBack={() => setCurrentView("home")} />
        )}
      </main>
    </div>
  );
}

export default App;
