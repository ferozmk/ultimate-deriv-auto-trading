/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface BotConfig {
  derivToken: string;
  isDemo: boolean;
  symbol: string;
  candleInterval: number; // in seconds, e.g. 60 for 1m
  baseStake: number;
  useRiskPercentage: boolean;
  riskPercentage: number;
  takeProfitUSD: number;
  stopLossUSD: number;
  dailyTargetUSD: number;
  dailyStopLossUSD: number;
  maxDrawdownUSD: number;
  maxDailyTrades: number;
  cooldownPeriodMinutes: number;
  telegramToken: string;
  telegramChatId: string;
  isBotPasswordEnabled: boolean;
}

export interface BotStats {
  balance: number;
  equity: number;
  initialBalance: number;
  totalProfitLoss: number;
  winRate: number;
  wins: number;
  losses: number;
  consecutiveWins: number;
  consecutiveLosses: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
  totalTrades: number;
  currentStreak: number; // positive for wins, negative for losses
  drawdown: number; // current drawdown USD
  maxDrawdown: number; // max drawdown USD recorded
  roi: number; // ROI %
  dailyTradesCount: number;
  startTime: string; // ISO date
  lastTradeTime: string | null;
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "info" | "success" | "warning" | "error" | "trade";
  message: string;
}

export interface Candle {
  time: number; // epoch in seconds
  open: number;
  high: number;
  low: number;
  close: number;
  rsi?: number;
  ema20?: number;
  ema50?: number;
  ema200?: number;
  atr?: number;
  isClosed: boolean;
}

export interface TradeResult {
  id: string; // contract id
  symbol: string;
  action: "CALL" | "PUT";
  stake: number;
  entryPrice: number;
  exitPrice: number | null;
  profit: number | null;
  status: "OPEN" | "WON" | "LOST" | "ERROR";
  openTime: number; // epoch s
  closeTime: number | null;
  barrier: number;
}

export interface BotState {
  isRunning: boolean;
  isAuthorized: boolean;
  connectionStatus: "DISCONNECTED" | "CONNECTING" | "CONNECTED" | "ERROR";
  currentBrokerTime: string;
  lastTickPrice: number;
  lastTickTime: number;
  martingaleLevel: number; // 0 to 5 indexes (1, 2, 4, 8, 17, 35)
  consecutiveLossesCount: number;
  cooldownUntil: string | null; // ISO timestamp
  activeTrade: TradeResult | null;
  recentTrades: TradeResult[];
}

export interface AppStateResponse {
  config: Omit<BotConfig, "derivToken" | "telegramToken"> & {
    hasDerivToken: boolean;
    hasTelegramToken: boolean;
  };
  stats: BotStats;
  state: BotState;
  candles: Candle[];
  logs: LogEntry[];
  isAuthenticated: boolean;
}
