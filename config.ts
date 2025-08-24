import { Language, SignalCategory, SignalDirection, SignalStatus, type Signal, type Broker, type User } from './types';

/**
 * =================================================================
 *  USER CONFIGURATION
 * =================================================================
 *  - This is where you define the initial users for the application.
 *  - IMPORTANT: Make sure at least one user has `isAdmin: true`. This will be the administrator account.
 */
export const INITIAL_USERS: User[] = [
  // Administrator Account: This user can access the admin panel.
  { id: 1, email: 'admin@example.com', isVip: true, vipExpiry: '2024-12-31', isAdmin: true },

  // VIP User Example
  { id: 2, email: 'vip@example.com', isVip: true, vipExpiry: '2024-11-15' },

  // Free User Example
  { id: 3, email: 'free@example.com', isVip: false },
];


/**
 * =================================================================
 *  BROKER CONFIGURATION
 * =================================================================
 *  - Define the list of recommended brokers and exchanges here.
 *  - `referralLink`: This is where you should put your affiliate link.
 */
export const MOCK_BROKERS: Broker[] = [
  { 
    name: 'Broker A', 
    logo: 'https://picsum.photos/seed/brokerA/40/40', 
    description: 'Low spreads and fast execution.', 
    referralLink: '#' 
  },
  { 
    name: 'Broker B', 
    logo: 'https://picsum.photos/seed/brokerB/40/40', 
    description: 'Great for crypto and forex trading.', 
    referralLink: '#' 
  },
  { 
    name: 'Exchange C', 
    logo: 'https://picsum.photos/seed/exchangeC/40/40', 
    description: 'Top choice for crypto enthusiasts.', 
    referralLink: '#' 
  },
];


/**
 * =================================================================
 *  INITIAL SIGNALS CONFIGURATION
 * =================================================================
 *  - This array populates the signal history.
 *  - You can add your past successful or unsuccessful signals here to showcase history to new users.
 */
export const INITIAL_SIGNALS: Signal[] = [
  { id: 1, symbol: 'EUR/USD', category: SignalCategory.FOREX, direction: SignalDirection.BUY, entryPoint: 1.075, takeProfit1: 1.078, takeProfit2: 1.081, takeProfit3: 1.085, stopLoss: 1.072, status: SignalStatus.TP2_HIT, statusDescription: 'TP2 hit, move SL to entry.', isVip: false, timestamp: '2023-10-27T10:00:00Z' },
  { id: 2, symbol: 'BTC/USDT', category: SignalCategory.CRYPTO, direction: SignalDirection.BUY_LIMIT, entryPoint: 68000, takeProfit1: 69500, takeProfit2: 71000, takeProfit3: 73000, stopLoss: 66500, status: SignalStatus.VALID, statusDescription: 'Waiting for price to reach entry point.', isVip: true, timestamp: '2023-10-27T11:30:00Z' },
  { id: 3, symbol: 'GBP/JPY', category: SignalCategory.FOREX, direction: SignalDirection.SELL, entryPoint: 198.5, takeProfit1: 198.0, takeProfit2: 197.5, takeProfit3: 196.8, stopLoss: 199.2, status: SignalStatus.ACTIVE, statusDescription: 'Waiting for entry confirmation.', isVip: true, timestamp: '2023-10-27T09:15:00Z' },
  { id: 4, symbol: 'ETH/USDT', category: SignalCategory.CRYPTO, direction: SignalDirection.SELL, entryPoint: 3500, takeProfit1: 3400, takeProfit2: 3300, takeProfit3: 3200, stopLoss: 3600, status: SignalStatus.CLOSED_LOSS, statusDescription: 'Closed at Stop Loss.', isVip: false, timestamp: '2023-10-26T14:00:00Z' },
  { id: 5, symbol: 'XAU/USD', category: SignalCategory.FOREX, direction: SignalDirection.BUY, entryPoint: 2350, takeProfit1: 2360, takeProfit2: 2375, takeProfit3: 2390, stopLoss: 2340, status: SignalStatus.CLOSED_PROFIT, statusDescription: 'All TPs hit. Closed for great profit.', isVip: false, timestamp: '2023-10-25T08:00:00Z' },
  { id: 6, symbol: 'ADA/USDT', category: SignalCategory.CRYPTO, direction: SignalDirection.SELL_LIMIT, entryPoint: 0.45, takeProfit1: 0.43, takeProfit2: 0.41, takeProfit3: 0.40, stopLoss: 0.47, status: SignalStatus.CANCELED, statusDescription: 'Market conditions changed, signal is no longer valid.', isVip: true, timestamp: '2023-10-24T18:00:00Z' },
];
