/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { Lock, Cpu, Eye, EyeOff, ShieldAlert } from "lucide-react";
import { motion } from "motion/react";

interface LoginProps {
  onLoginSuccess: (token: string) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });

      const data = await res.json();
      if (res.ok && data.token) {
        onLoginSuccess(data.token);
      } else {
        setError(data.error || "Connection refused. Invalid password.");
      }
    } catch (err) {
      setError("Failed to execute request. Ensure the backend server is active.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#070b13] flex items-center justify-center p-4 selection:bg-cyan-500 selection:text-black">
      {/* Background Glows */}
      <div className="absolute top-1/4 left-1/4 -translate-y-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-950/20 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-y-1/2 translate-x-1/2 w-96 h-96 bg-emerald-950/10 rounded-full blur-[120px] pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md bg-slate-900/60 backdrop-blur-xl border border-slate-800 p-8 rounded-2xl shadow-2xl relative overflow-hidden"
      >
        {/* Sleek top highlight */}
        <div className="absolute top-0 left-0 right-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500 to-transparent opacity-50" />

        <div className="flex flex-col items-center mb-8">
          <div className="w-14 h-14 bg-gradient-to-br from-cyan-400 via-sky-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg shadow-cyan-500/10 mb-4 ring-1 ring-white/10">
            <Cpu className="text-black w-7 h-7" />
          </div>
          <h1 className="text-2xl font-sans font-bold tracking-tight text-white mb-1.5 flex items-center gap-2">
            DERIV <span className="text-cyan-400 font-mono text-xl tracking-widest font-black">ULTRA</span>
          </h1>
          <p className="text-xs font-mono text-slate-400 tracking-wider">
            AUTOMATIC ALGORITHMIC BOT
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-mono text-slate-400 mb-2 uppercase tracking-widest">
              Access Password
            </label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 pointer-events-none text-slate-500">
                <Lock className="w-4 h-4" />
              </span>
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password..."
                required
                className="w-full bg-[#0a0f1d]/90 border border-slate-800 focus:border-cyan-500 rounded-xl py-3 pl-10 pr-10 text-white placeholder-slate-600 focus:outline-none transition-all text-sm font-mono tracking-wide"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 flex items-center pr-3.5 text-slate-500 hover:text-cyan-400 cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {error && (
            <motion.div
              initial={{ opacity: 0, y: -5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-2.5 bg-red-950/30 border border-red-900/50 p-3.5 rounded-xl text-xs text-red-300 font-mono"
            >
              <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{error}</span>
            </motion.div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full relative group cursor-pointer bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black font-semibold py-3.5 px-4 rounded-xl transition-all duration-300 shadow-lg shadow-cyan-500/10 font-sans tracking-wide shrink-0 disabled:opacity-50"
          >
            <span className="flex items-center justify-center gap-2">
              {loading ? "AUTHENTICATING..." : "AUTHORIZE ACCESS"}
            </span>
          </button>
        </form>

        <div className="mt-8 pt-5 border-t border-slate-800/60 flex items-center justify-between text-[10px] text-slate-500 font-mono">
          <span>PORT: 3000 Secured</span>
          <span>Ultra Edition v2.1</span>
        </div>
      </motion.div>
    </div>
  );
}
