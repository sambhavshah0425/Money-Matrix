import { useState, useEffect, useCallback } from "react";
import api from "./api/axios";
import NixonAuth from "./pages/NixonAuth";
import Dashboard from "./pages/Dashboard";
import LandingPage from "./pages/LandingPage";

function readStoredUser() {
  try {
    const raw = sessionStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function App() {
  const [token, setToken] = useState(() => sessionStorage.getItem("token"));
  const [user, setUser] = useState(() => readStoredUser());
  const [showAuth, setShowAuth] = useState(false);

  const handleLogout = useCallback(() => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    setToken(null);
    setUser(null);
    setShowAuth(false);
  }, []);

  const handleAuthSuccess = useCallback((newToken, newUser) => {
    sessionStorage.setItem("token", newToken);
    if (newUser) {
      sessionStorage.setItem("user", JSON.stringify(newUser));
    }
    setToken(newToken);
    setUser(newUser || null);
  }, []);

  const handleUserUpdate = useCallback((updatedUser) => {
    setUser(updatedUser);
    if (updatedUser) {
      sessionStorage.setItem("user", JSON.stringify(updatedUser));
    }
  }, []);

  useEffect(() => {
    const onExpired = () => handleLogout();
    window.addEventListener("auth:expired", onExpired);
    return () => window.removeEventListener("auth:expired", onExpired);
  }, [handleLogout]);

  useEffect(() => {
    if (!token) return;
    let active = true;
    api
      .get("/auth/me")
      .then((res) => {
        if (active && res.data?.user) {
          handleUserUpdate(res.data.user);
        }
      })
      .catch(() => {
        // 401 handled by axios interceptor
      });
    return () => {
      active = false;
    };
  }, [token, handleUserUpdate]);

  if (token) {
    return (
      <Dashboard
        user={user}
        onUserUpdate={handleUserUpdate}
        onLogout={handleLogout}
      />
    );
  }

  if (showAuth) {
    return (
      <NixonAuth
        onAuthSuccess={handleAuthSuccess}
        onBack={() => setShowAuth(false)}
      />
    );
  }

  return <LandingPage onGetStarted={() => setShowAuth(true)} />;
}

export default App;
