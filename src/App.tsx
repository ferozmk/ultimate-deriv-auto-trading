/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

export default function App() {
  const [authToken, setAuthToken] = useState<string | null>(
    localStorage.getItem("deriv_ultra_token")
  );

  function handleLoginSuccess(token: string) {
    localStorage.setItem("deriv_ultra_token", token);
    setAuthToken(token);
  }

  function handleLogout() {
    localStorage.removeItem("deriv_ultra_token");
    setAuthToken(null);
  }

  if (!authToken) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return <Dashboard authToken={authToken} onLogout={handleLogout} />;
}

