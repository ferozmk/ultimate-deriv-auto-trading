/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from "react";
import {
  Play,
  Square,
  RefreshCw,
  Sliders,
  LogOut,
  TrendingUp,
  Activity,
  DollarSign,
  Percent,
  ShieldCheck,
  AlertTriangle,
  History,
  Terminal,
  Send,
  Zap,
  CheckCircle,
  HelpCircle,
  BarChart4,
  CheckCircle2,
  XCircle,
  Settings,
  Flame,
  Clock
} from "lucide-react";
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  ReferenceLine
} from "recharts";
import { motion, AnimatePresence } from "motion/react";
import { AppStateResponse, Candle, TradeResult } from "../types";

interface DashboardProps {
  authToken: string;
  onLogout: () => void;
}

export default function Dashboard({ authToken, onLogout }: DashboardProps) {
  const [data, setData] = useState<AppStateResponse | null>(null);
  const [activeTab, setActiveTab] = useState<"dashboard" | "settings" | "logs">("dashboard");
  const [loading, setLoading] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  // Form states matching types
  const [formDerivToken, setFormDerivToken] = useState("");
  const [formIsDemo, setFormIsDemo] = useState(true);
  const [formSymbol, setFormSymbol] = useState("R_100");
  const [formCandleInterval, setFormCandleInterval] = useState(60);
  const [formBaseStake, setFormBaseStake] = useState(1.0);
  const [formUseRiskPercentage, setFormUseRiskPercentage] = useState(false);
  const [formRiskPercentage, setFormRiskPercentage] = useState(1.0);
  const [formTakeProfitUSD, setFormTakeProfitUSD] = useState(0.9);
  const [formStopLossUSD, setFormStopLossUSD] = useState(1.0);
  const [formDailyTargetUSD, setFormDailyTargetUSD] = useState(10.0);
  const [formDailyStopLossUSD, setFormDailyStopLossUSD] = useState(15.0);
  const [formMaxDrawdownUSD, setFormMaxDrawdownUSD] = useState(50.0);
  const [formMaxDailyTrades, setFormMaxDailyTrades] = useState(100);
  const [formCooldownPeriod, setFormCooldownPeriod] = useState(5);
  const [formTelegramToken, setFormTelegramToken] = useState("");
  const [formTelegramChatId, setFormTelegramChatId] = useState("");

  const logContainerRef = useRef<HTMLDivElement | null>(null);

  // Poll state every 1.5 seconds
  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 1500);
    return () => clearInterval(interval);
  }, [authToken]);

  // Scroll current logs to bottom dynamically inside the container without scrolling the entire page
  useEffect(() => {
    if (activeTab === "dashboard" && logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [data?.logs, activeTab]);

  async function fetchState() {
    try {
      const res = await fetch("/api/state", {
        headers: { Authorization: `Bearer ${authToken}` },
      });
      if (res.ok) {
        const payload: AppStateResponse = await res.json();
        setData(payload);
        
        // Prefill form states on first load ONLY when blank or to sync backend properties
        if (payload.config) {
          // Verify we aren't overriding user currently typing
          setFormIsDemo((curr) => curr === undefined ? payload.config.isDemo : curr);
        }
      } else if (res.status === 401) {
        onLogout();
      }
    } catch (err) {
      console.error("Error retrieving metrics telemetry:", err);
    }
  }

  // Prepopulate config inputs
  function loadConfigIntoForm() {
    if (!data) return;
    const c = data.config;
    setFormSymbol(c.symbol);
    setFormCandleInterval(c.candleInterval);
    setFormBaseStake(c.baseStake);
    setFormUseRiskPercentage(c.useRiskPercentage);
    setFormRiskPercentage(c.riskPercentage);
    setFormTakeProfitUSD(c.takeProfitUSD);
    setFormStopLossUSD(c.stopLossUSD);
    setFormDailyTargetUSD(c.dailyTargetUSD);
    setFormDailyStopLossUSD(c.dailyStopLossUSD);
    setFormMaxDrawdownUSD(c.maxDrawdownUSD);
    setFormMaxDailyTrades(c.maxDailyTrades);
    setFormCooldownPeriod(c.cooldownPeriodMinutes);
  }

  // Trigger loading config into states when opening the settings tab
  useEffect(() => {
    if (activeTab === "settings" && data) {
      loadConfigIntoForm();
    }
  }, [activeTab]);

  async function handleToggleBot() {
    if (!data) return;
    const nextAction = data.state.isRunning ? "STOP" : "START";
    setLoading(true);

    try {
      const res = await fetch("/api/control", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ action: nextAction }),
      });
      const result = await res.json();
      if (!res.ok) {
        alert(result.error || "Execution failed. Check configurations.");
      }
      fetchState();
    } catch (err) {
      alert("Network timeout. API did not respond.");
    } finally {
      setLoading(false);
    }
  }

  async function handleResetStats() {
    setLoading(true);
    try {
      await fetch("/api/stats/reset", {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      fetchState();
    } catch (err) {
      console.error("Purging statistics error:", err);
    } finally {
      setLoading(false);
    }
  }

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setSaveSuccess(null);

    const configBody: any = {
      isDemo: formIsDemo,
      symbol: formSymbol,
      candleInterval: Number(formCandleInterval),
      baseStake: Number(formBaseStake),
      useRiskPercentage: formUseRiskPercentage,
      riskPercentage: Number(formRiskPercentage),
      takeProfitUSD: Number(formTakeProfitUSD),
      stopLossUSD: Number(formStopLossUSD),
      dailyTargetUSD: Number(formDailyTargetUSD),
      dailyStopLossUSD: Number(formDailyStopLossUSD),
      maxDrawdownUSD: Number(formMaxDrawdownUSD),
      maxDailyTrades: Number(formMaxDailyTrades),
      cooldownPeriodMinutes: Number(formCooldownPeriod),
    };

    if (formDerivToken) configBody.derivToken = formDerivToken;
    if (formTelegramToken) configBody.telegramToken = formTelegramToken;
    if (formTelegramChatId) configBody.telegramChatId = formTelegramChatId;

    try {
      const res = await fetch("/api/config", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
        },
        body: JSON.stringify({ config: configBody }),
      });
      if (res.ok) {
        setSaveSuccess("System parameters deployed and compiled successfully!");
        setFormDerivToken(""); // Clear after success
        setFormTelegramToken("");
        fetchState();
        setTimeout(() => setSaveSuccess(null), 3000);
      } else {
        const err = await res.json();
        alert(err.error || "Save configuration process errors.");
      }
    } catch (err) {
      alert("Failed submitting configs.");
    } finally {
      setLoading(false);
    }
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-[#070b13] flex items-center justify-center font-mono text-slate-400">
        <div className="flex flex-col items-center gap-4">
          <RefreshCw className="animate-spin text-cyan-400 w-10 h-10" />
          <p className="tracking-widest text-xs uppercase animate-pulse">
            Connecting to bot daemon...
          </p>
        </div>
      </div>
    );
  }

  const { stats, state, candles, logs } = data;

  // Custom tooltips styling for graphs
  const CustomChartTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const item = payload[0].payload;
      return (
        <div className="bg-slate-950/95 border border-slate-800 p-3.5 rounded-xl font-mono text-xs text-slate-300 shadow-2xl">
          <p className="text-slate-500 mb-1.5">{new Date(item.time * 1000).toLocaleTimeString()}</p>
          <div className="space-y-1">
            <p className="flex justify-between gap-5"><span className="text-white font-semibold">Price:</span> <span className="text-cyan-400 font-bold">${Number(item.close).toFixed(3)}</span></p>
            {item.ema20 && <p className="flex justify-between gap-5"><span>EMA 20:</span> <span className="text-amber-400">${item.ema20}</span></p>}
            {item.ema50 && <p className="flex justify-between gap-5"><span>EMA 50:</span> <span className="text-purple-400">${item.ema50}</span></p>}
            {item.ema200 && <p className="flex justify-between gap-5"><span>EMA 200:</span> <span className="text-indigo-400">${item.ema200}</span></p>}
            {item.rsi && <p className="flex justify-between gap-5"><span>RSI(14):</span> <span className="text-emerald-400">{item.rsi}</span></p>}
            {item.atr && <p className="flex justify-between gap-5"><span>ATR(14):</span> <span className="text-cyan-300">{item.atr}</span></p>}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="main-container min-h-screen bg-[#070b13] text-slate-300 font-sans selection:bg-cyan-500 selection:text-black pb-12">
      {/* Background Decorative Rings */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-cyan-950/10 to-transparent blur-[150px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-gradient-to-tr from-emerald-950/5 to-transparent blur-[150px] pointer-events-none" />

      {/* Main Structural Navbar */}
      <header className="sticky top-0 z-30 bg-[#070b13]/80 backdrop-blur-md border-b border-slate-800/80 px-4 lg:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-cyan-500 to-emerald-500 rounded-lg flex items-center justify-center shadow-md shadow-cyan-500/10 ring-1 ring-white/10">
              <Zap className="text-black w-5 h-5 shrink-0" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold text-white tracking-tight">
                  DERIV <span className="text-cyan-400 font-mono text-base tracking-widest font-black">ULTRA</span>
                </h1>
                <span className="bg-slate-800/70 border border-slate-700/60 text-[9px] font-mono text-cyan-300 px-1.5 py-0.5 rounded uppercase font-semibold">
                  {data.config.isDemo ? "DEMO MODE" : "REAL ACCOUNT"}
                </span>
              </div>
              <p className="text-[10px] font-mono text-slate-500 tracking-wider">
                CLOSED CANDLE ALGORITHMIC BOT ENGINE
              </p>
            </div>
          </div>

          {/* Real-time Status Pills */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Run Indicator */}
            <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl px-3.5 py-1.5 flex items-center gap-2 font-mono text-xs shadow-inner">
              <span className="text-slate-500">ENGINE:</span>
              {state.isRunning ? (
                <span className="text-emerald-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping" />
                  RUNNING
                </span>
              ) : (
                <span className="text-slate-400 font-bold flex items-center gap-1.5">
                  <span className="w-2 h-2 bg-slate-600 rounded-full" />
                  HALTED
                </span>
              )}
            </div>

            {/* Connection Status */}
            <div className="bg-slate-900/90 border border-slate-800/80 rounded-xl px-3.5 py-1.5 flex items-center gap-2 font-mono text-xs shadow-inner">
              <span className="text-slate-500">WS FEED:</span>
              {state.connectionStatus === "CONNECTED" ? (
                <span className="text-cyan-400 font-bold flex items-center gap-1">
                  ● ACTIVE
                </span>
              ) : state.connectionStatus === "CONNECTING" ? (
                <span className="text-amber-500 font-bold animate-pulse">CONNECTING</span>
              ) : (
                <span className="text-red-400 font-bold">● DISCONNECTED</span>
              )}
            </div>

            {/* Navigation Tabs */}
            <nav className="flex bg-slate-950/80 border border-slate-800/80 p-1 rounded-xl">
              <button
                onClick={() => setActiveTab("dashboard")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono tracking-wide cursor-pointer transition-all ${
                  activeTab === "dashboard"
                    ? "bg-slate-800 text-white font-semibold"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                CONSOLE
              </button>
              <button
                onClick={() => setActiveTab("settings")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono tracking-wide cursor-pointer transition-all ${
                  activeTab === "settings"
                    ? "bg-slate-800 text-white font-semibold"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                SETTINGS
              </button>
              <button
                onClick={() => setActiveTab("logs")}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-mono tracking-wide cursor-pointer transition-all ${
                  activeTab === "logs"
                    ? "bg-slate-800 text-white font-semibold"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                LOGS ({logs.length})
              </button>
            </nav>

            <button
              onClick={onLogout}
              className="bg-red-950/30 hover:bg-red-950/50 border border-red-900/40 hover:border-red-800 text-red-400 p-2 rounded-xl transition-all cursor-pointer"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <main className="dashboard-content max-w-7xl mx-auto px-4 lg:px-8 mt-8">
        <AnimatePresence mode="wait">
          {/* TAB 1: DASHBOARD CONSOLE ASPECT */}
          {activeTab === "dashboard" && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Telemetry Indicator Cards Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {/* Account Balance Card */}
                <div className="bg-slate-900/50 border border-slate-800/70 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3 text-slate-800 group-hover:text-cyan-500/5 transition-all">
                    <DollarSign className="w-14 h-14" />
                  </div>
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">
                    Wallet Balance
                  </p>
                  <p className="text-2xl font-bold text-white font-mono tracking-tight glow-cyan-sm">
                    ${stats.balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-[10px] font-mono mt-1 text-slate-400 flex items-center gap-1">
                    Equity: <span className="font-semibold text-white">${stats.equity.toFixed(2)}</span>
                  </p>
                </div>

                {/* Return On Investment P&L Card */}
                <div className="bg-slate-900/50 border border-slate-800/70 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3 text-slate-800 group-hover:text-indigo-500/5 transition-all">
                    <TrendingUp className="w-14 h-14" />
                  </div>
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">
                    Cumulative P&L
                  </p>
                  <p
                    className={`text-2xl font-bold font-mono tracking-tight ${
                      stats.totalProfitLoss >= 0 ? "text-emerald-400" : "text-red-400"
                    }`}
                  >
                    {stats.totalProfitLoss >= 0 ? "+" : ""}
                    ${stats.totalProfitLoss.toFixed(2)}
                  </p>
                  <p className="text-[10px] font-mono mt-1 text-slate-400 flex items-center gap-1">
                    ROI:{" "}
                    <span
                      className={`font-semibold ${
                        stats.roi >= 0 ? "text-emerald-400" : "text-red-400"
                      }`}
                    >
                      {stats.roi >= 0 ? "+" : ""}
                      {stats.roi.toFixed(2)}%
                    </span>
                  </p>
                </div>

                {/* Win/Loss & Winrate Ratio Card */}
                <div className="bg-slate-900/50 border border-slate-800/70 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3 text-slate-800 group-hover:text-emerald-500/5 transition-all">
                    <Percent className="w-14 h-14" />
                  </div>
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">
                    Win Rate Ratio
                  </p>
                  <p className="text-2xl font-bold text-cyan-400 font-mono tracking-tight">
                    {stats.winRate.toFixed(1)}%
                  </p>
                  <p className="text-[10px] font-mono mt-1 text-slate-400">
                    <span className="text-emerald-400 font-semibold">{stats.wins} W</span>
                    {" "}/{" "}
                    <span className="text-red-400 font-semibold">{stats.losses} L</span>
                    {" "}({stats.totalTrades} Total)
                  </p>
                </div>

                {/* Drawdown Risk Card */}
                <div className="bg-slate-900/50 border border-slate-800/70 p-5 rounded-2xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 p-3 text-slate-800 group-hover:text-red-500/5 transition-all">
                    <AlertTriangle className="w-14 h-14" />
                  </div>
                  <p className="text-xs font-mono text-slate-500 uppercase tracking-widest mb-1">
                    Max Drawdown
                  </p>
                  <p className="text-2xl font-bold text-red-400 font-mono tracking-tight">
                    ${stats.maxDrawdown.toFixed(2)}
                  </p>
                  <p className="text-[10px] font-mono mt-1 text-slate-400 flex items-center gap-1">
                    Current: <span className="text-white">${stats.drawdown.toFixed(2)}</span> / Limit: ${data.config.maxDrawdownUSD}
                  </p>
                </div>
              </div>

              {/* STREAK & RUNTIME TELEMETRY STRIP */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Consecutive Streaks */}
                <div className="flex items-center gap-3.5 bg-slate-950/60 border border-slate-800/60 rounded-xl p-3.5 text-xs font-mono">
                  <Flame className="w-5 h-5 text-amber-500 shrink-0" />
                  <div>
                    <p className="text-slate-500 uppercase text-[10px]">Active Consecutive Streak</p>
                    <p className="text-slate-300">
                      Wins Streak: <span className="text-emerald-400 font-bold">{stats.consecutiveWins}</span> (Max: {stats.maxConsecutiveWins}) | Losses: <span className="text-red-400 font-bold">{stats.consecutiveLosses}</span> (Max: {stats.maxConsecutiveLosses})
                    </p>
                  </div>
                </div>

                {/* Cooldown Information */}
                <div className="flex items-center gap-3.5 bg-slate-950/60 border border-slate-800/60 rounded-xl p-3.5 text-xs font-mono">
                  <Clock className="w-5 h-5 text-cyan-400 shrink-0" />
                  <div>
                    <p className="text-slate-500 uppercase text-[10px]">Cool-down Status / Next</p>
                    {state.cooldownUntil ? (
                      <p className="text-amber-400 font-bold animate-pulse">
                        COOLING UNTIL: {new Date(state.cooldownUntil).toLocaleTimeString()}
                      </p>
                    ) : (
                      <p className="text-emerald-400 font-semibold">Active & Armed (No Cooldown)</p>
                    )}
                  </div>
                </div>

                {/* Runtime Statistics */}
                <div className="flex items-center gap-3.5 bg-slate-950/60 border border-slate-800/60 rounded-xl p-3.5 text-xs font-mono">
                  <Activity className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-slate-500 uppercase text-[10px]">System Host Diagnostics</p>
                    <p className="text-slate-400">
                      Since Launch: <span className="text-white font-medium">{new Date(stats.startTime).toLocaleTimeString()}</span> | Daily Count: <span className="text-white font-medium">{stats.dailyTradesCount} / {data.config.maxDailyTrades}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Bot Control Actions bar */}
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-5 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-950/10 rounded-full blur-3xl pointer-events-none" />
                
                <div>
                  <h3 className="text-white font-bold text-base flex items-center gap-2">
                    <Activity className="w-5 h-5 text-cyan-400 shrink-0" />
                    Algorithmic Orchestration Panel
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Ensure Deriv Private API token is successfully authorized prior to activating the background running engine.
                  </p>
                </div>

                <div className="flex items-center gap-3 w-full md:w-auto">
                  <button
                    id="activate-bot-btn"
                    onClick={handleToggleBot}
                    disabled={loading}
                    className={`flex-1 md:flex-none flex items-center justify-center gap-2 px-7 py-3.5 rounded-xl text-sm font-bold tracking-wider cursor-pointer font-sans transition-all duration-300 ${
                      state.isRunning
                        ? "bg-red-500 hover:bg-red-400 text-black shadow-lg shadow-red-500/15"
                        : "bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-black shadow-lg shadow-cyan-500/10"
                    }`}
                  >
                    {state.isRunning ? (
                      <>
                        <Square className="w-4 h-4 fill-black shrink-0" />
                        HALT EXECUTION
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4 fill-black shrink-0" />
                        ACTIVATE BOT
                      </>
                    )}
                  </button>

                  <button
                    id="reset-btn"
                    onClick={handleResetStats}
                    disabled={loading}
                    className="bg-slate-800 hover:bg-slate-700 hover:text-white border border-slate-700/60 p-3.5 rounded-xl text-xs font-mono text-slate-300 transition-all cursor-pointer flex items-center gap-2 shrink-0"
                    title="Reset trading session analytics"
                  >
                    <RefreshCw className="w-4 h-4 shrink-0" />
                    <span>RESET</span>
                  </button>
                </div>
              </div>

              {/* Live Technical Analytics Chart */}
              <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-4 lg:p-6 shadow-xl relative overflow-hidden">
                <div className="flex items-center justify-between mb-6 pb-4 border-b border-slate-800/60">
                  <div className="flex items-center gap-2.5">
                    <BarChart4 className="w-5 h-5 text-cyan-400 shrink-0" />
                    <div>
                      <h4 className="text-white font-bold text-sm">Real-time Advanced Technical Indicator Canvas</h4>
                      <p className="text-[10px] font-mono text-slate-500 uppercase tracking-widest mt-0.5">
                        {data.config.symbol} — {data.config.candleInterval / 60}M Candle Granularity
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-cyan-400 rounded-sm" />PRICE</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-amber-400 rounded-sm" />EMA 20</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-purple-400 rounded-sm" />EMA 50</span>
                    <span className="flex items-center gap-1.5"><span className="w-2.5 h-[2px] bg-indigo-500/80 rounded-sm" />EMA 200</span>
                  </div>
                </div>

                {candles.length === 0 ? (
                  <div className="h-64 flex items-center justify-center font-mono text-xs text-slate-500 border border-dashed border-slate-800 rounded-xl bg-slate-950/20">
                    Waiting for official candles stream history from broker...
                  </div>
                ) : (
                  <div className="space-y-4">
                    {/* Upper Price / Moving Averages Canvas */}
                    <div className="h-60 w-full">
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={candles} margin={{ top: 5, right: 5, left: -10, bottom: 0 }}>
                          <XAxis dataKey="time" type="number" domain={["dataMin", "dataMax"]} tickFormatter={(tick) => new Date(tick * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} stroke="#334155" style={{ fontSize: "9px" }} />
                          <YAxis domain={["auto", "auto"]} stroke="#334155" style={{ fontSize: "9px" }} />
                          <Tooltip content={<CustomChartTooltip />} />
                          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                          <Area type="monotone" dataKey="close" stroke="#06b6d4" strokeWidth={1.5} fill="url(#colorPrice)" />
                          <Line type="monotone" dataKey="ema20" dot={false} stroke="#fbbf24" strokeWidth={1} />
                          <Line type="monotone" dataKey="ema50" dot={false} stroke="#c084fc" strokeWidth={1} />
                          <Line type="monotone" dataKey="ema200" dot={false} stroke="#6366f1" strokeWidth={1.5} strokeDasharray="4 4" />
                          <defs>
                            <linearGradient id="colorPrice" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.15}/>
                              <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0}/>
                            </linearGradient>
                          </defs>
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>

                    {/* Lower RSI Panel */}
                    <div className="h-28 w-full border-t border-slate-800/45 pt-4">
                      <div className="flex items-center justify-between font-mono text-[9px] text-slate-500 mb-2">
                        <span>RSI (14) OSCILLATOR DECK</span>
                        <span className="text-emerald-400 font-semibold select-none">OB: 70</span>
                        <span className="text-red-400 font-semibold select-none">OS: 30</span>
                      </div>
                      <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={candles} margin={{ top: 0, right: 5, left: -10, bottom: 5 }}>
                          <XAxis dataKey="time" type="number" domain={["dataMin", "dataMax"]} tickFormatter={(tick) => new Date(tick * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} stroke="#334155" style={{ fontSize: "9px" }} />
                          <YAxis domain={[0, 100]} ticks={[30, 50, 70]} stroke="#334155" style={{ fontSize: "9px" }} />
                          <Tooltip content={<CustomChartTooltip />} />
                          <CartesianGrid stroke="#1e293b" strokeDasharray="3 3" vertical={false} />
                          <ReferenceLine y={70} stroke="#ef4444" strokeWidth={1} strokeDasharray="3 3" />
                          <ReferenceLine y={30} stroke="#10b981" strokeWidth={1} strokeDasharray="3 3" />
                          <ReferenceLine y={50} stroke="#475569" strokeWidth={1} />
                          <Line type="monotone" dataKey="rsi" dot={false} stroke="#10b981" strokeWidth={1.5} />
                        </ComposedChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </div>

              {/* Dynamic Logging Feed & Active Positions Container Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                {/* Active & Recent Trades Board */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 lg:col-span-7 flex flex-col h-96">
                  <h4 className="text-white font-bold text-sm mb-4.5 flex items-center gap-2">
                    <History className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                    Execution Positions Log
                  </h4>

                  <div className="flex-1 overflow-y-auto space-y-3 pr-1.5 scrollbar-thin">
                    {/* Active position card */}
                    {state.activeTrade && (
                      <div className="bg-cyan-950/20 border border-cyan-800/50 p-4 rounded-xl flex items-center justify-between animate-pulse">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="bg-cyan-500 text-black font-black font-mono text-[9px] px-1.5 py-0.5 rounded uppercase">
                              {state.activeTrade.action}
                            </span>
                            <span className="text-white font-bold text-sm font-mono tracking-tight">Active Trade</span>
                          </div>
                          <p className="text-xs text-slate-400 font-mono">
                            Symbol: <span className="text-white">{state.activeTrade.symbol}</span> | Entry: ${state.activeTrade.entryPrice}
                          </p>
                        </div>
                        <div className="space-y-1 text-right">
                          <p className="text-sm font-mono text-cyan-400 font-bold">${state.activeTrade.stake.toFixed(2)}</p>
                          <p className="text-[10px] text-cyan-500 font-mono uppercase tracking-wider">RESOLVING CONTRACT...</p>
                        </div>
                      </div>
                    )}

                    {/* Historical resolved positions */}
                    {state.recentTrades.length === 0 && !state.activeTrade ? (
                      <div className="h-full flex flex-col items-center justify-center text-slate-500 font-mono text-xs gap-2">
                        <Activity className="w-8 h-8 text-slate-700 animate-pulse" />
                        <span>No historical trade logs in session cache.</span>
                      </div>
                    ) : (
                      state.recentTrades.map((t, idx) => (
                        <div key={`${t.id || idx}-${idx}`} className="bg-slate-950/40 border border-slate-800/80 p-3.5 rounded-xl flex items-center justify-between hover:bg-slate-950/80 transition-all duration-200">
                          <div className="space-y-1">
                            <div className="flex items-center gap-1.5">
                              <span className={`font-mono text-[9px] font-black px-1.5 py-0.5 rounded uppercase ${
                                t.status === "WON" ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" : "bg-red-500/10 text-red-400 border border-red-500/20"
                              }`}>
                                {t.status}
                              </span>
                              <span className={`text-xs font-bold font-mono ${t.action === "CALL" ? "text-cyan-400" : "text-amber-400"}`}>
                                BUY {t.action}
                              </span>
                              <span className="text-[10px] font-mono text-slate-500">#{t.id}</span>
                            </div>
                            <p className="text-[10px] text-slate-500 font-mono">
                              Entry: ${t.entryPrice?.toFixed(3)} | Close: ${t.exitPrice?.toFixed(3)} | Time: {new Date((t.closeTime || 0) * 1000).toLocaleTimeString()}
                            </p>
                          </div>
                          <div className="text-right font-mono">
                            <p className={`text-sm font-bold ${t.profit && t.profit >= 0 ? "text-emerald-400 animate-pulse" : "text-red-400"}`}>
                              {t.profit && t.profit >= 0 ? "+" : ""}${t.profit?.toFixed(2)}
                            </p>
                            <span className="text-[10px] text-slate-500 uppercase tracking-widest">Stake: ${t.stake.toFixed(2)}</span>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Live Console Terminal Feed */}
                <div className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 lg:col-span-5 flex flex-col h-96 relative">
                  <h4 className="text-white font-bold text-sm mb-4.5 flex items-center gap-2">
                    <Terminal className="w-4.5 h-4.5 text-cyan-400 shrink-0" />
                    Automated Telemetry Logs
                  </h4>

                  <div
                    ref={logContainerRef}
                    className="flex-1 overflow-y-auto bg-slate-950/80 border border-slate-800/80 p-3.5 rounded-xl font-mono text-[10px] space-y-2 pr-1.5 scrollbar-thin"
                  >
                    {logs.length === 0 ? (
                      <p className="text-slate-600 italic">Logs are compiling...</p>
                    ) : (
                      logs.slice(0, 50).map((log, idx) => (
                        <p key={`${log.id || idx}-${idx}`} className="leading-relaxed">
                          <span className="text-slate-600 select-none">[{new Date(log.timestamp).toLocaleTimeString()}]</span>{" "}
                          <span className={`font-semibold ${
                            log.level === "success" ? "text-emerald-400" :
                            log.level === "warning" ? "text-amber-400 font-extrabold" :
                            log.level === "error" ? "text-red-400 font-bold underline" :
                            log.level === "trade" ? "text-cyan-400 font-bold" :
                            "text-slate-400"
                          }`}>
                            {log.message}
                          </span>
                        </p>
                      ))
                    )}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 2: ADVANCED ALGORITHMIC CONFIGURATION CONFIG */}
          {activeTab === "settings" && (
            <motion.div
              key="settings"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 lg:p-8 shadow-2xl relative overflow-hidden"
            >
              <div className="absolute top-0 right-0 w-64 h-64 bg-cyan-950/5 rounded-full blur-3xl pointer-events-none" />

              <div className="flex items-center justify-between pb-6 mb-8 border-b border-slate-800/60">
                <div>
                  <h3 className="text-white text-lg font-bold flex items-center gap-2.5">
                    <Sliders className="text-cyan-400 w-5.5 h-5.5" />
                    Algorithmic Parameter Panel
                  </h3>
                  <p className="text-xs text-slate-400 mt-1">
                    Fine-tune limits, risk thresholds, and token secrets on the closed-candle strategy parser.
                  </p>
                </div>
                
                <button
                  type="button"
                  onClick={loadConfigIntoForm}
                  className="bg-slate-800 hover:bg-slate-700/80 cursor-pointer border border-slate-700/60 px-4 py-2 rounded-xl text-xs font-mono transition-all text-white flex items-center gap-1.5"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Discard Changes
                </button>
              </div>

              <form onSubmit={handleSaveConfig} className="space-y-8">
                {/* Save message notification popup bubble */}
                {saveSuccess && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex items-center gap-2.5 bg-emerald-950/35 border border-emerald-900/60 p-4 rounded-xl text-xs text-emerald-300 font-mono"
                  >
                    <CheckCircle className="w-4 h-4 text-emerald-400" />
                    <span>{saveSuccess}</span>
                  </motion.div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  {/* STEP 1: Broker Connection & Market Identity */}
                  <div className="space-y-5 bg-slate-950/40 border border-slate-800/60 p-5 rounded-2xl">
                    <p className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest border-b border-slate-800/60 pb-2 flex items-center gap-1.5">
                      <Zap className="w-4 h-4 shrink-0" />
                      1. Broker Connection
                    </p>

                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Account Type Profile</label>
                      <div className="grid grid-cols-2 gap-2 p-1 bg-[#0a0f1d] border border-slate-800 rounded-xl font-mono text-xs">
                        <button
                          type="button"
                          onClick={() => setFormIsDemo(true)}
                          className={`py-2 px-1.5 cursor-pointer rounded-lg font-bold transition-all ${
                            formIsDemo ? "bg-cyan-500 text-black" : "text-slate-500 hover:text-slate-300"
                          }`}
                        >
                          DEMO WALLET
                        </button>
                        <button
                          type="button"
                          onClick={() => setFormIsDemo(false)}
                          className={`py-2 px-1.5 cursor-pointer rounded-lg font-bold transition-all ${
                            !formIsDemo ? "bg-amber-500 text-black" : "text-slate-500 hover:text-slate-300"
                          }`}
                        >
                          REAL WALLET
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Deriv API Connection Private Token</label>
                      <input
                        id="api-token"
                        type="password"
                        placeholder="••••••••••••••••••••••••••••••••"
                        value={formDerivToken}
                        onChange={(e) => setFormDerivToken(e.target.value)}
                        className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-4 font-mono text-xs text-white placeholder-slate-600 focus:outline-none transition-all"
                      />
                      <p className="text-[10px] text-slate-500 font-mono mt-1.5 leading-relaxed">
                        {data.config.hasDerivToken ? "✔️ Private token configured in memory. Leave blank to retain existing key." : "⚡ Required. Acquire authorization tokens inside Account Settings > API Token on Deriv dashboard."}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Volatility Index</label>
                        <select
                          value={formSymbol}
                          onChange={(e) => setFormSymbol(e.target.value)}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-3.5 font-mono text-xs text-white uppercase focus:outline-none transition-all"
                        >
                          <option value="R_10">Volatility 10 Index</option>
                          <option value="R_25">Volatility 25 Index</option>
                          <option value="R_50">Volatility 50 Index</option>
                          <option value="R_75">Volatility 75 Index</option>
                          <option value="R_100">Volatility 100 Index</option>
                          <option value="1HZ100V">Volatility 100 (1s)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Granularity (Candle Close)</label>
                        <select
                          value={formCandleInterval}
                          onChange={(e) => setFormCandleInterval(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-3.5 font-mono text-xs text-white focus:outline-none transition-all"
                        >
                          <option value={60}>1 MINUTE</option>
                          <option value={120}>2 MINUTES</option>
                          <option value={300}>5 MINUTES</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  {/* STEP 2: Staking Strategy & Risk Parameters */}
                  <div className="space-y-5 bg-slate-950/40 border border-slate-800/60 p-5 rounded-2xl">
                    <p className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest border-b border-slate-800/60 pb-2 flex items-center gap-1.5">
                      <Percent className="w-4 h-4 shrink-0" />
                      2. Stake & Strict Risk Management
                    </p>

                    <div className="grid grid-cols-1 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Initial Base Stake amount (USD)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={formBaseStake}
                          onChange={(e) => setFormBaseStake(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-4 font-mono text-xs text-white focus:outline-none transition-all"
                        />
                      </div>

                      <div className="border border-slate-800 bg-[#0a0f1d] rounded-xl p-3">
                        <div className="flex items-center justify-between mb-2">
                          <label className="text-[11px] font-mono text-slate-400">Scale via Risk %</label>
                          <input
                            type="checkbox"
                            checked={formUseRiskPercentage}
                            onChange={(e) => setFormUseRiskPercentage(e.target.checked)}
                            className="w-4 h-4 accent-cyan-400 border border-slate-800 rounded outline-none shrink-0"
                          />
                        </div>
                        <input
                          type="number"
                          step="0.1"
                          disabled={!formUseRiskPercentage}
                          value={formRiskPercentage}
                          onChange={(e) => setFormRiskPercentage(Number(e.target.value))}
                          className="w-full bg-[#040810] disabled:opacity-40 border border-slate-850 focus:border-cyan-500 rounded-lg py-2 px-3 font-mono text-xs text-white focus:outline-none transition-all"
                        />
                        <p className="text-[9px] text-slate-500 font-mono mt-1.5">Percentage of balance to risk on base stake.</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Take Profit (USD)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={formTakeProfitUSD}
                          onChange={(e) => setFormTakeProfitUSD(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-4 font-mono text-xs text-white focus:outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Stop Loss (USD)</label>
                        <input
                          type="number"
                          step="0.01"
                          required
                          value={formStopLossUSD}
                          onChange={(e) => setFormStopLossUSD(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-4 font-mono text-xs text-white focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="border border-slate-800/80 bg-slate-900/40 rounded-xl p-3.5 space-y-1.5 font-mono text-[10px]">
                      <p className="text-amber-400 font-bold tracking-wider flex items-center gap-1 uppercase select-none">
                        <Flame className="w-3.5 h-3.5 shrink-0" />
                        Martingale Armed: True
                      </p>
                      <p className="text-slate-500 leading-relaxed">
                        Defines sequence progression on consecutive losses: <span className="text-slate-300 font-semibold font-mono">Stake × 1x, 2x, 4x, 8x, 17x, 35x</span>. Hard reset triggers after steps resolve.
                      </p>
                    </div>
                  </div>

                  {/* STEP 3: Profit Targets & Emergency Boundaries */}
                  <div className="space-y-5 bg-slate-950/40 border border-slate-800/60 p-5 rounded-2xl">
                    <p className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-widest border-b border-slate-800/60 pb-2 flex items-center gap-1.5">
                      <ShieldCheck className="w-4 h-4 shrink-0" />
                      3. Operational Boundaries & Alerts
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Daily Target Profit ($)</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={formDailyTargetUSD}
                          onChange={(e) => setFormDailyTargetUSD(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-4 font-mono text-xs text-white focus:outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-mono text-slate-400 tracking-wider mb-2">Daily Stop Loss ($)</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={formDailyStopLossUSD}
                          onChange={(e) => setFormDailyStopLossUSD(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-4 font-mono text-xs text-white focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono text-slate-400">
                      <div>
                        <label className="block text-[11px] text-slate-400 tracking-wider mb-2">Max Drawdown ($)</label>
                        <input
                          type="number"
                          step="0.1"
                          required
                          value={formMaxDrawdownUSD}
                          onChange={(e) => setFormMaxDrawdownUSD(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-3 font-mono text-slate-300 focus:outline-none transition-all"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] text-slate-400 tracking-wider mb-2">Max Daily Trades</label>
                        <input
                          type="number"
                          required
                          value={formMaxDailyTrades}
                          onChange={(e) => setFormMaxDailyTrades(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-3 px-3 font-mono text-slate-300 focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 gap-2">
                      <div>
                        <label className="block text-[11px] font-mono text-[#cbd5e1] tracking-wider mb-2">Consecutive 3 Loss Cooldown (Mins)</label>
                        <input
                          type="number"
                          required
                          value={formCooldownPeriod}
                          onChange={(e) => setFormCooldownPeriod(Number(e.target.value))}
                          className="w-full bg-[#0a0f1d] border border-slate-800 focus:border-cyan-500 rounded-xl py-2.5 px-4 font-mono text-xs text-slate-300 focus:outline-none transition-all"
                        />
                      </div>
                    </div>

                    <div className="border border-slate-800 bg-slate-950/40 rounded-xl p-3.5 space-y-3.5">
                      <p className="text-[11px] font-mono text-slate-400 uppercase tracking-widest border-b border-slate-800 pb-1.5">
                        📢 Telegram Notifications
                      </p>
                      <div className="space-y-2 text-xs font-mono">
                        <input
                          type="password"
                          placeholder="Telegram Bot Token Secrets..."
                          value={formTelegramToken}
                          onChange={(e) => setFormTelegramToken(e.target.value)}
                          className="w-full bg-[#0a0f1d] border border-slate-850 rounded-lg py-2.5 px-3 font-mono text-xs text-slate-300 focus:outline-none"
                        />
                        <input
                          type="text"
                          placeholder="Telegram Private Chat ID (numbers)..."
                          value={formTelegramChatId}
                          onChange={(e) => setFormTelegramChatId(e.target.value)}
                          className="w-full bg-[#0a0f1d] border border-slate-850 rounded-lg py-2.5 px-3 font-mono text-xs text-slate-300 focus:outline-none"
                        />
                        <p className="text-[9px] text-slate-500 leading-relaxed">
                          {data.config.hasTelegramToken ? "✔️ Telegram notifications synced & active." : "Provide credentials to broadcast active signals."}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Submitting Options Bar */}
                <div className="border-t border-slate-800/65 pt-6 flex items-center justify-end gap-3.5">
                  <button
                    type="submit"
                    disabled={loading}
                    className="cursor-pointer bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-black font-semibold px-9 py-3.5 rounded-xl transition-all duration-300 shadow-md shadow-cyan-400/10 font-sans tracking-wide text-sm shrink-0"
                  >
                    DEPLOY BOT PARAMETERS
                  </button>
                </div>
              </form>
            </motion.div>
          )}

          {/* TAB 3: COMPLETE TELEMETRY LOG ARCHIVE */}
          {activeTab === "logs" && (
            <motion.div
              key="logs"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="bg-slate-900/40 border border-slate-800 rounded-2xl p-5 lg:p-6 shadow-2xl relative"
            >
              <div className="flex items-center justify-between pb-4 mb-6 border-b border-slate-800/60">
                <div className="flex items-center gap-2">
                  <Terminal className="text-cyan-400 w-4.5 h-4.5" />
                  <h3 className="text-white font-bold text-sm">Compiled System Execution Log</h3>
                </div>
                <div className="font-mono text-[10px] text-slate-500 uppercase tracking-widest select-none">
                  Total buffered logs: {logs.length}
                </div>
              </div>

              <div className="bg-slate-950/80 border border-slate-800/80 rounded-xl p-4 md:p-6 font-mono text-xs space-y-2 h-[500px] overflow-y-auto scrollbar-thin">
                {logs.length === 0 ? (
                  <p className="text-slate-500 italic">No historical traces mapped inside session cache.</p>
                ) : (
                  logs.slice(0, 50).map((log, idx) => (
                    <div key={`${log.id || idx}-${idx}`} className="flex items-start gap-4 hover:bg-slate-900/20 py-0.5 rounded px-1 transition-all">
                      <span className="text-slate-600 select-none">[{new Date(log.timestamp).toLocaleString()}]</span>{" "}
                      <span className={`flex-1 font-mono tracking-wide leading-relaxed ${
                        log.level === "success" ? "text-emerald-400 font-medium" :
                        log.level === "warning" ? "text-amber-400 font-semibold" :
                        log.level === "error" ? "text-red-400 font-bold underline" :
                        log.level === "trade" ? "text-cyan-400 font-bold" :
                        "text-slate-300"
                      }`}>
                        {log.message}
                      </span>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
