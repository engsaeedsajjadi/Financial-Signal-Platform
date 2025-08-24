# Financial Signal Platform - راهنمای پروژه

This document provides instructions on how to customize and deploy the frontend of the Financial Signal Platform.
این سند شامل دستورالعمل‌هایی برای سفارشی‌سازی و استقرار بخش فرانت‌اند پلتفرم سیگنال‌دهی مالی است.

---

## 1. How to Customize Data (نحوه سفارشی‌سازی داده‌ها)

All the initial data for the application is located in a single file: `config.ts`. You only need to edit this file to change the app's content.
تمام داده‌های اولیه برنامه در یک فایل واحد قرار دارد: `config.ts`. برای تغییر محتوای برنامه، فقط کافی است این فایل را ویرایش کنید.

### Editing Users (ویرایش کاربران)

Open `config.ts` and find the `INITIAL_USERS` array.

- **`id`**: A unique number for each user.
- **`email`**: The user's login email. The admin user should have a real email you control.
- **`isVip`**: `true` if the user has a VIP subscription, otherwise `false`.
- **`vipExpiry`**: The expiration date for the VIP subscription (format: 'YYYY-MM-DD').
- **`isAdmin`**: **Crucially**, set this to `true` for the one user who will be the administrator.

**Example (مثال):**
```ts
export const INITIAL_USERS: User[] = [
  // This is the Administrator account
  { id: 1, email: 'your-admin-email@gmail.com', isVip: true, vipExpiry: '2025-12-31', isAdmin: true },
  
  // A sample VIP user
  { id: 2, email: 'sample-vip@example.com', isVip: true, vipExpiry: '2024-11-15' },
  
  // A sample free user
  { id: 3, email: 'sample-free@example.com', isVip: false },
];
```

### Editing Signals (ویرایش سیگنال‌ها)

In `config.ts`, find the `INITIAL_SIGNALS` array. You can add your past signals here to populate the history.

**Example (مثال):**
```ts
export const INITIAL_SIGNALS: Signal[] = [
  { 
    id: 1, 
    symbol: 'EUR/USD', 
    category: SignalCategory.FOREX, 
    direction: SignalDirection.BUY, 
    entryPoint: 1.075, 
    takeProfit1: 1.078, 
    takeProfit2: 1.081, 
    takeProfit3: 1.085, 
    stopLoss: 1.072, 
    status: SignalStatus.TP2_HIT, 
    statusDescription: 'TP2 hit, move SL to entry.', 
    isVip: false, 
    timestamp: '2023-10-27T10:00:00Z' 
  },
  // Add more signals here...
];
```

### Editing Brokers (ویرایش بروکرها)

In `config.ts`, find the `MOCK_BROKERS` array.

- **`name`**: The broker's name.
- **`logo`**: A URL to the broker's logo image.
- **`description`**: A short description.
- **`referralLink`**: Your affiliate/referral link for the broker.

**Example (مثال):**
```ts
export const MOCK_BROKERS: Broker[] = [
  { 
    name: 'Your Favorite Broker', 
    logo: 'https://path-to-your.logo/image.png', 
    description: 'The best broker for beginners and experts.', 
    referralLink: 'https://your-referral-link.com' 
  },
  // Add more brokers here...
];
```

---

## 2. Deployment Instructions (دستورالعمل استقرار)

This project is a modern static web application. You can host it for free on services like Vercel or Netlify. Here’s a simple guide using **Vercel**.

### Step 1: Prepare Your Code
Ensure your code is pushed to a GitHub, GitLab, or Bitbucket repository.

### Step 2: Deploy on Vercel
1.  **Sign up** on [Vercel](https://vercel.com) using your GitHub/GitLab/Bitbucket account.
2.  From your Vercel dashboard, click **"Add New... -> Project"**.
3.  **Import** the repository containing your project code.
4.  Vercel will automatically detect that it's a Vite-based project. The settings should be pre-configured correctly:
    - **Build Command:** `npm run build` (or similar)
    - **Output Directory:** `dist`
5.  Click **"Deploy"**.
6.  Wait a minute or two for Vercel to build and deploy your site. Once it's done, you will be given a public URL where your application is live!

---

## 3. Next Steps: Connecting to a Backend (مرحله بعدی: اتصال به بک‌اند)

This project is a **complete frontend application**. For full functionality in a live environment, it needs to be connected to a secure backend.

### Why is a backend needed? (چرا به بک‌اند نیاز است؟)
- **Security:** To protect your Gemini API Key. The key should **never** be stored in the frontend code.
- **Data Persistence:** To save users, signals, and articles in a database so that data isn't lost when the app is closed.
- **Authentication:** To manage user logins securely.

### How to connect? (چگونه متصل شویم؟)
The frontend is already prepared for this.
- The AI Analysis feature now sends a request to `/api/generate-analysis`. Your backend developer needs to create this endpoint. This endpoint will securely call the Gemini API on the server.
- The functions in `DataContext` (`updateUser`, `addSignal`, etc.) are designed to be easily replaced with real API calls to your backend.

Your next step is to hire a backend developer to build the API that will power this frontend application.
قدم بعدی شما، استخدام یک توسعه‌دهنده بک‌اند برای ساخت API است که این برنامه فرانت‌اند را قدرتمند سازد.
