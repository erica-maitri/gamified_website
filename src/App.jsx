import { useState } from "react";
import LoadingPage from "./components/LoadingPage";
import "./App.css";

function App() {
  const [showLoader, setShowLoader] = useState(true);

  return (
    <>
      {showLoader && (
        <LoadingPage onComplete={() => setShowLoader(false)} />
      )}
      
      <div className={`content-container ${!showLoader ? "content-visible" : ""}`}>
        <main className="simple-landing">
          <div className="badge">DEVELOPER STUDENTS CLUB</div>
          <h1 className="landing-title">DSC</h1>
          <div className="divider"></div>
          <p className="landing-subtitle">
            Ancient Wisdom &amp; Modern Engineering
          </p>
          <div className="construction-card">
            <p className="notice-text">
              This landing page is currently under construction.
            </p>
            <p className="notice-subtext">
              The landing page content for this section will be implemented here by another team member.
            </p>
          </div>
        </main>
      </div>
    </>
  );
}

export default App;
