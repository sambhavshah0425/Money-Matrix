import { useState, useEffect } from "react";
import NixonAuth from "./pages/NixonAuth";
import Dashboard from "./pages/Dashboard";
import LandingPage from "./pages/LandingPage";

function App() {
  const [token, setToken] = useState(null);
  const [showAuth, setShowAuth] = useState(false);

  useEffect(() => {
    const storedToken = sessionStorage.getItem("token");
    setToken(storedToken);
  }, []);

  // Already authenticated → go straight to dashboard
  if (token) return <Dashboard />;

  // User clicked CTA on landing page → show auth
  if (showAuth) return <NixonAuth />;

  // Default: show landing page
  return <LandingPage onGetStarted={() => setShowAuth(true)} />;
}

export default App;