
export enum Language {
  EN = 'en',
  FA = 'fa',
  AR = 'ar',
}

export enum SignalCategory {
  FOREX = 'Forex',
  CRYPTO = 'Crypto',
}

export enum SignalDirection {
  BUY = 'BUY',
  SELL = 'SELL',
  BUY_LIMIT = 'BUY_LIMIT',
  SELL_LIMIT = 'SELL_LIMIT',
}

export enum SignalStatus {
  ACTIVE = 'ACTIVE',
  TP1_HIT = 'TP1_HIT',
  TP2_HIT = 'TP2_HIT',
  TP3_HIT = 'TP3_HIT',
  CLOSED_PROFIT = 'CLOSED_PROFIT',
  CLOSED_LOSS = 'CLOSED_LOSS',
  VALID = 'VALID',
  CANCELED = 'CANCELED',
}

export interface Signal {
  id: number;
  symbol: string;
  category: SignalCategory;
  direction: SignalDirection;
  entryPoint: number;
  takeProfit1: number;
  takeProfit2: number;
  takeProfit3: number;
  stopLoss: number;
  status: SignalStatus;
  statusDescription: string;
  isVip: boolean;
  timestamp: string;
}

export interface Broker {
  name: string;
  logo: string;
  description: string;
  referralLink: string;
}

export interface Article {
  id: number;
  title: string;
  content: string;
  timestamp: string;
}

export interface User {
  id: number;
  email: string;
  isVip: boolean;
  vipExpiry?: string;
  isAdmin?: boolean;
}