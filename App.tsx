import React, { useState, useEffect, createContext, useContext, useCallback, useMemo } from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Language, SignalCategory, SignalDirection, SignalStatus, type Signal, type Broker, type Article, type User } from './types';
import { generateMarketAnalysis } from './services/geminiService';
import { INITIAL_SIGNALS, INITIAL_USERS, MOCK_BROKERS } from './config';

// --- ICONS ---
const HomeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>;
const ChartIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 3v18h18"/><path d="m19 9-5 5-4-4-3 3"/></svg>;
const NewsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 22h16a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H8a2 2 0 0 0-2 2v16a2 2 0 0 1-2 2Zm0 0a2 2 0 0 1-2-2V4"/><path d="M16 2v4"/><path d="M8 2v4"/><path d="M8 10h4"/><path d="M8 14h8"/><path d="M8 18h5"/></svg>;
const BriefcaseIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="14" x="2" y="7" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></svg>;
const SettingsIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12.22 2h-.44a2 2 0 0 0-2 2v.18a2 2 0 0 1-1 1.73l-.43.25a2 2 0 0 1-2 0l-.15-.08a2 2 0 0 0-2.73.73l-.22.38a2 2 0 0 0 .73 2.73l.15.1a2 2 0 0 1 0 2.23l-.15.08a2 2 0 0 0-.73 2.73l.22.38a2 2 0 0 0 2.73.73l.15-.08a2 2 0 0 1 2 0l.43.25a2 2 0 0 1 1 1.73V20a2 2 0 0 0 2 2h.44a2 2 0 0 0 2-2v-.18a2 2 0 0 1 1-1.73l.43-.25a2 2 0 0 1 2 0l.15.08a2 2 0 0 0 2.73-.73l.22-.38a2 2 0 0 0-.73-2.73l-.15-.08a2 2 0 0 1 0-2.23l.15-.08a2 2 0 0 0 .73-2.73l-.22-.38a2 2 0 0 0-2.73-.73l-.15.08a2 2 0 0 1-2 0l-.43-.25a2 2 0 0 1-1-1.73V4a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="3"/></svg>;
const MenuIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg>;
const VipIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14.5 13.5h-5l-1 5h7zM13 3l-1.5 5h4L14 3zM3 3l4 8H3zM21 3l-4 8h4zM12 13a2 2 0 1 0 0-4 2 2 0 0 0 0 4z"/></svg>;
const UsersIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></svg>;
const DashboardIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>;
const LogoutIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" x2="9" y1="12" y2="12"/></svg>;
const CheckCircleIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>;
const ErrorIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>

// --- TRANSLATIONS ---
const translations = {
  en: {
    appName: "Signal Pro", home: "Home", signals: "Signals", analysis: "AI Analysis", brokers: "Brokers", settings: "Settings", vip: "Upgrade to VIP", userStatus: "User Status", free: "Free", vipMember: "VIP Member", expiresOn: "Expires on", activeSignals: "Active Signals", history: "History", forex: "Forex", crypto: "Crypto", entry: "Entry", tp1: "TP1", tp2: "TP2", tp3: "TP3", sl: "SL", performance: "Signal Performance", profit: "Profit", loss: "Loss", generateAnalysis: "Generate AI Analysis", enterTopic: "e.g., BTC/USD price trend", generating: "Generating...", recommendedBrokers: "Recommended Brokers & Exchanges", language: "Language", notifications: "Notifications", forexSignals: "Forex Signals", cryptoSignals: "Crypto Signals", newsAlerts: "News & Analysis Alerts", adminPanel: "Admin Panel", switchToUserView: "Switch to User View", switchToAdminView: "Switch to Admin View", dashboard: "Dashboard", totalUsers: "Total Users", vipUsers: "VIP Users", manageUsers: "Manage Users", searchUser: "Search by email...", email: "Email", password: "Password", status: "Status", expiryDate: "Expiry Date", actions: "Actions", makeVip: "Make VIP", manageSignals: "Manage Signals", createSignal: "Create Signal", symbol: "Symbol", direction: "Direction", entryPoint: "Entry Point", takeProfit1: "Take Profit 1", takeProfit2: "Take Profit 2", takeProfit3: "Take Profit 3", stopLoss: "Stop Loss", targetAudience: "Target Audience", allUsers: "All Users", vipOnly: "VIP Only", publishSignal: "Publish Signal", publishing: "Publishing...", activeSignalsManagement: "Active Signals Management", updateStatus: "Update Status", statusDescription: "Status Description", manageContent: "Manage Content", title: "Title", content: "Content", publishArticle: "Publish Article", login: "Login", logout: "Logout", invalidCredentials: "Invalid credentials. Please try again.", vipUpgradeTitle: "Upgrade to VIP", vipUpgradeInstructions: "For information on conditions and to purchase a subscription, please message the Telegram ID [@YourAdminID].", close: "Close", setMarketingRate: "Set Marketing Success Rate", direction_BUY: "Buy", direction_SELL: "Sell", direction_BUY_LIMIT: "Buy Limit", direction_SELL_LIMIT: "Sell Limit", status_ACTIVE: "Active", status_TP1_HIT: "TP1 Hit", status_TP2_HIT: "TP2 Hit", status_TP3_HIT: "TP3 Hit", status_CLOSED_PROFIT: "Closed in Profit", status_CLOSED_LOSS: "Closed in Loss", status_VALID: "Valid", status_CANCELED: "Canceled", set_valid: "Set Valid", set_canceled: "Cancel", noActiveSignals: "No active signals to manage.", userPromotedToVip: "User promoted to VIP successfully.", signalPublished: "Signal published successfully.", signalStatusUpdated: "Signal status updated.", validationError: "Please fill all required fields correctly.", analysisError: "Failed to generate analysis. Please try again.",
  },
  fa: {
    appName: "سیگنال پرو", home: "خانه", signals: "سیگنال‌ها", analysis: "تحلیل هوش مصنوعی", brokers: "بروکرها", settings: "تنظیمات", vip: "ارتقا به VIP", userStatus: "وضعیت کاربر", free: "رایگان", vipMember: "عضو VIP", expiresOn: "تاریخ انقضا", activeSignals: "سیگنال‌های فعال", history: "تاریخچه", forex: "فارکس", crypto: "کریپتو", entry: "ورود", tp1: "سود ۱", tp2: "سود ۲", tp3: "سود ۳", sl: "ضرر", performance: "عملکرد سیگنال‌ها", profit: "سود", loss: "ضرر", generateAnalysis: "تولید تحلیل با هوش مصنوعی", enterTopic: "مثال: روند قیمت بیت‌کوین", generating: "در حال تولید...", recommendedBrokers: "بروکرهای پیشنهادی", language: "زبان", notifications: "اعلان‌ها", forexSignals: "سیگنال‌های فارکس", cryptoSignals: "سیگنال‌های کریپتو", newsAlerts: "اخبار و تحلیل‌ها", adminPanel: "پنل مدیریت", switchToUserView: "مشاهده پنل کاربری", switchToAdminView: "مشاهده پنل مدیریت", dashboard: "داشبورد", totalUsers: "تعداد کل کاربران", vipUsers: "کاربران VIP", manageUsers: "مدیریت کاربران", searchUser: "جستجو با ایمیل...", email: "ایمیل", password: "رمز عبور", status: "وضعیت", expiryDate: "تاریخ انقضا", actions: "عملیات", makeVip: "VIP کردن", manageSignals: "مدیریت سیگنال‌ها", createSignal: "ایجاد سیگنال", symbol: "نماد", direction: "جهت", entryPoint: "نقطه ورود", takeProfit1: "حد سود ۱", takeProfit2: "حد سود ۲", takeProfit3: "حد سود ۳", stopLoss: "حد ضرر", targetAudience: "مخاطب", allUsers: "همه کاربران", vipOnly: "فقط VIP", publishSignal: "انتشار سیگنال", publishing: "در حال انتشار...", activeSignalsManagement: "مدیریت سیگنال‌های فعال", updateStatus: "بروزرسانی وضعیت", statusDescription: "توضیحات وضعیت", manageContent: "مدیریت محتوا", title: "عنوان", content: "محتوا", publishArticle: "انتشار مقاله", login: "ورود", logout: "خروج", invalidCredentials: "اطلاعات ورود نامعتبر است. لطفاً دوباره تلاش کنید.", vipUpgradeTitle: "ارتقا به VIP", vipUpgradeInstructions: "برای اطلاع از شرایط و خرید اشتراک، لطفاً به آیدی تلگرام [@YourAdminID] پیام دهید.", close: "بستن", setMarketingRate: "تنظیم نرخ موفقیت بازاریابی", direction_BUY: "خرید", direction_SELL: "فروش", direction_BUY_LIMIT: "خرید لیمیت", direction_SELL_LIMIT: "فروش لیمیت", status_ACTIVE: "فعال", status_TP1_HIT: "سود ۱ زده شد", status_TP2_HIT: "سود ۲ زده شد", status_TP3_HIT: "سود ۳ زده شد", status_CLOSED_PROFIT: "بسته شده در سود", status_CLOSED_LOSS: "بسته شده در ضرر", status_VALID: "معتبر", status_CANCELED: "لغو شد", set_valid: "اعتبارسنجی", set_canceled: "لغو کردن", noActiveSignals: "هیچ سیگنال فعالی برای مدیریت وجود ندارد.", userPromotedToVip: "کاربر با موفقیت به VIP ارتقا یافت.", signalPublished: "سیگنال با موفقیت منتشر شد.", signalStatusUpdated: "وضعیت سیگنال به‌روز شد.", validationError: "لطفا تمام فیلدهای الزامی را به درستی پر کنید.", analysisError: "خطا در تولید تحلیل. لطفاً دوباره تلاش کنید.",
  },
  ar: {
    appName: "سيجنال برو", home: "الرئيسية", signals: "الإشارات", analysis: "تحليل الذكاء الاصطناعي", brokers: "الوسطاء", settings: "الإعدادات", vip: "الترقية إلى VIP", userStatus: "حالة المستخدم", free: "مجاني", vipMember: "عضو VIP", expiresOn: "تاريخ الانتهاء", activeSignals: "الإشارات النشطة", history: "السجل", forex: "فوركس", crypto: "عملات رقمية", entry: "دخول", tp1: "ربح ١", tp2: "ربح ٢", tp3: "ربح ٣", sl: "خسارة", performance: "أداء الإشارات", profit: "ربح", loss: "خسارة", generateAnalysis: "إنشاء تحليل بالذكاء الاصطناعي", enterTopic: "مثال: اتجاه سعر البيتكوين", generating: "جاري الإنشاء...", recommendedBrokers: "الوسطاء الموصى بهم", language: "اللغة", notifications: "الإشعارات", forexSignals: "إشارات الفوركس", cryptoSignals: "إشارات العملات الرقمية", newsAlerts: "تنبيهات الأخبار والتحليلات", adminPanel: "لوحة الإدارة", switchToUserView: "التبديل إلى عرض المستخدم", switchToAdminView: "التبديل إلى عرض المسؤول", dashboard: "لوحة التحكم", totalUsers: "إجمالي المستخدمين", vipUsers: "مستخدمو VIP", manageUsers: "إدارة المستخدمين", searchUser: "البحث بالبريد الإلكتروني...", email: "البريد الإلكتروني", password: "كلمة المرور", status: "الحالة", expiryDate: "تاريخ الانتهاء", actions: "الإجراءات", makeVip: "جعله VIP", manageSignals: "إدارة الإشارات", createSignal: "إنشاء إشارة", symbol: "الرمز", direction: "الاتجاه", entryPoint: "نقطة الدخول", takeProfit1: "أخذ الربح 1", takeProfit2: "أخذ الربح 2", takeProfit3: "أخذ الربح 3", stopLoss: "إيقاف الخسارة", targetAudience: "الجمهور المستهدف", allUsers: "كل المستخدمين", vipOnly: "VIP فقط", publishSignal: "نشر الإشارة", publishing: "يتم النشر...", activeSignalsManagement: "إدارة الإشارات النشطة", updateStatus: "تحديث الحالة", statusDescription: "وصف الحالة", manageContent: "إدارة المحتوى", title: "العنوان", content: "المحتوى", publishArticle: "نشر المقال", login: "تسجيل الدخول", logout: "تسجيل الخروج", invalidCredentials: "بيانات الاعتماد غير صالحة. يرجى المحاولة مرة أخرى.", vipUpgradeTitle: "الترقية إلى VIP", vipUpgradeInstructions: "للحصول على معلومات حول الشروط وشراء اشتراك، يرجى مراسلة معرف تليجرام [@YourAdminID].", close: "إغلاق", setMarketingRate: "تحديد نسبة نجاح التسويق", direction_BUY: "شراء", direction_SELL: "بيع", direction_BUY_LIMIT: "شراء محدود", direction_SELL_LIMIT: "بيع محدود", status_ACTIVE: "نشط", status_TP1_HIT: "تم تحقيق الربح 1", status_TP2_HIT: "تم تحقيق الربح 2", status_TP3_HIT: "تم تحقيق الربح 3", status_CLOSED_PROFIT: "مغلق في الربح", status_CLOSED_LOSS: "مغلق في الخسارة", status_VALID: "صالح", status_CANCELED: "ملغاة", set_valid: "تحديد كصالح", set_canceled: "إلغاء", noActiveSignals: "لا توجد إشارات نشطة لإدارتها.", userPromotedToVip: "تمت ترقية المستخدم إلى VIP بنجاح.", signalPublished: "تم نشر الإشارة بنجاح.", signalStatusUpdated: "تم تحديث حالة الإشارة.", validationError: "يرجى ملء جميع الحقول المطلوبة بشكل صحيح.", analysisError: "فشل في إنشاء التحليل. يرجى المحاولة مرة أخرى.",
  },
};

// --- CONTEXTS ---

// Language Context
type LanguageContextType = {
  lang: Language;
  setLang: (lang: Language) => void;
  t: (key: keyof typeof translations.en) => string;
  dir: 'ltr' | 'rtl';
};

const LanguageContext = createContext<LanguageContextType | null>(null);

const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLang] = useState<Language>(Language.EN);
  const dir: 'ltr' | 'rtl' = (lang === Language.FA || lang === Language.AR) ? 'rtl' : 'ltr';

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  const t = useCallback((key: keyof typeof translations.en) => {
    return translations[lang][key] || translations.en[key];
  }, [lang]);

  const value = useMemo(() => ({ lang, setLang, t, dir }), [lang, t, dir]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within a LanguageProvider');
  return context;
};

// Auth Context
type AuthContextType = {
  currentUser: User | null;
  login: (email: string) => User | null;
  logout: () => void;
};

const AuthContext = createContext<AuthContextType | null>(null);

const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const { users } = useData(); // Get users from DataContext
    const [currentUser, setCurrentUser] = useState<User | null>(null);

    const login = (email: string): User | null => {
        const user = users.find(u => u.email.toLowerCase() === email.toLowerCase());
        if (user) {
            setCurrentUser(user);
            return user;
        }
        return null;
    };

    const logout = () => setCurrentUser(null);
    
    const value = useMemo(() => ({ currentUser, login, logout }), [currentUser, users]);

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) throw new Error('useAuth must be used within an AuthProvider');
    return context;
};

// Notification Context (for Toasts)
type Notification = { id: number; message: string; type: 'success' | 'error' };
type NotificationContextType = {
    addNotification: (message: string, type: 'success' | 'error') => void;
};
const NotificationContext = createContext<NotificationContextType | null>(null);

const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [notifications, setNotifications] = useState<Notification[]>([]);

    const addNotification = useCallback((message: string, type: 'success' | 'error' = 'success') => {
        const id = Date.now();
        setNotifications(prev => [...prev, { id, message, type }]);
        setTimeout(() => {
            setNotifications(prev => prev.filter(n => n.id !== id));
        }, 3000);
    }, []);

    return (
        <NotificationContext.Provider value={{ addNotification }}>
            {children}
            <div className="fixed top-4 right-4 z-[100] space-y-2">
                {notifications.map(n => (
                    <div key={n.id} className={`text-white font-semibold py-2 px-4 rounded-lg shadow-lg flex items-center gap-2 animate-fade-in-down ${n.type === 'success' ? 'bg-green-600' : 'bg-red-600'}`}>
                        {n.type === 'success' ? <CheckCircleIcon /> : <ErrorIcon />}
                         {n.message}
                    </div>
                ))}
            </div>
        </NotificationContext.Provider>
    );
};

const useNotification = () => {
    const context = useContext(NotificationContext);
    if (!context) throw new Error('useNotification must be used within a NotificationProvider');
    return context;
};


// Data Context (Single Source of Truth)
type DataContextType = {
    signals: Signal[];
    users: User[];
    brokers: Broker[];
    marketableSuccessRate: number;
    setMarketableSuccessRate: (rate: number) => void;
    // Async functions to simulate API calls
    updateUser: (userId: number, updates: Partial<User>) => Promise<void>;
    addSignal: (newSignal: Omit<Signal, 'id' | 'timestamp'>) => Promise<void>;
    updateSignal: (signalId: number, updates: Partial<Signal>) => Promise<void>;
};

const DataContext = createContext<DataContextType | null>(null);

const DataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [signals, setSignals] = useState<Signal[]>(INITIAL_SIGNALS);
    const [users, setUsers] = useState<User[]>(INITIAL_USERS);
    const [brokers, setBrokers] = useState<Broker[]>(MOCK_BROKERS);
    const [marketableSuccessRate, setMarketableSuccessRate] = useState(85);
    
    // Simulates an API call with a delay
    const mockApiCall = (duration = 500) => new Promise(resolve => setTimeout(resolve, duration));

    const updateUser = async (userId: number, updates: Partial<User>) => {
        await mockApiCall();
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, ...updates } : u));
    };

    const addSignal = async (newSignalData: Omit<Signal, 'id' | 'timestamp'>) => {
        await mockApiCall(800);
        const newSignal: Signal = {
            ...newSignalData,
            id: Date.now(),
            timestamp: new Date().toISOString(),
        };
        setSignals(prev => [newSignal, ...prev]);
    };
    
    const updateSignal = async (signalId: number, updates: Partial<Signal>) => {
        await mockApiCall();
        setSignals(prev => prev.map(s => s.id === signalId ? { ...s, ...updates } : s));
    };

    const value = useMemo(() => ({
        signals,
        users,
        brokers,
        marketableSuccessRate,
        setMarketableSuccessRate,
        updateUser,
        addSignal,
        updateSignal
    }), [signals, users, brokers, marketableSuccessRate]);

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

const useData = () => {
    const context = useContext(DataContext);
    if (!context) throw new Error('useData must be used within a DataProvider');
    return context;
};


// --- REUSABLE COMPONENTS ---

const VipUpgradeModal: React.FC<{ isOpen: boolean; onClose: () => void; }> = ({ isOpen, onClose }) => {
    const { t } = useLanguage();
    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 bg-black bg-opacity-75 z-50 flex justify-center items-center p-4" onClick={onClose}>
            <div className="bg-gray-800 rounded-lg shadow-xl p-6 w-full max-w-md text-center border border-gray-700" onClick={(e) => e.stopPropagation()}>
                <h2 className="text-2xl font-bold text-yellow-400 mb-4">{t('vipUpgradeTitle')}</h2>
                <p className="text-gray-300 mb-6">{t('vipUpgradeInstructions')}</p>
                <button onClick={onClose} className="bg-blue-600 text-white font-semibold px-6 py-2 rounded-md hover:bg-blue-700 transition-colors">{t('close')}</button>
            </div>
        </div>
    );
};

const SignalCard: React.FC<{ signal: Signal, isVip: boolean }> = ({ signal, isVip }) => {
    const { t, dir } = useLanguage();
    const isBuy = signal.direction.includes('BUY');
    const isLocked = signal.isVip && !isVip;

    const statusColor = {
        [SignalStatus.ACTIVE]: 'text-blue-400', [SignalStatus.TP1_HIT]: 'text-green-400', [SignalStatus.TP2_HIT]: 'text-green-400', [SignalStatus.TP3_HIT]: 'text-green-400', [SignalStatus.CLOSED_PROFIT]: 'text-green-500 font-bold', [SignalStatus.CLOSED_LOSS]: 'text-red-500 font-bold', [SignalStatus.VALID]: 'text-yellow-400', [SignalStatus.CANCELED]: 'text-gray-500 line-through',
    }[signal.status];

    if (isLocked) {
        return (
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-md relative overflow-hidden flex flex-col justify-center items-center h-full min-h-[280px]">
                <div className="absolute inset-0 bg-black bg-opacity-50 backdrop-blur-sm z-10 flex flex-col items-center justify-center p-4 text-center">
                    <VipIcon />
                    <h3 className="text-lg font-bold text-yellow-400 mt-2">{t('vip')}</h3>
                    <p className="text-gray-300 text-sm mt-1">This is a VIP signal. Upgrade your account to view details.</p>
                </div>
                <h3 className="text-xl font-bold text-white">{signal.symbol}</h3>
                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${isBuy ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>{t(`direction_${signal.direction}` as keyof typeof translations.en)}</span>
            </div>
        );
    }
    
    return (
        <div className={`bg-gray-800 p-4 rounded-lg border border-gray-700 shadow-md`}>
            <div className="flex justify-between items-center mb-3">
                <h3 className="text-xl font-bold text-white">{signal.symbol}</h3>
                <span className={`px-3 py-1 text-sm font-semibold rounded-full ${isBuy ? 'bg-green-600 text-white' : 'bg-red-600 text-white'}`}>{t(`direction_${signal.direction}` as keyof typeof translations.en)}</span>
            </div>
            <div className={`grid grid-cols-2 gap-y-2 text-sm ${dir === 'rtl' ? 'text-right' : 'text-left'}`}>
                <div className="text-gray-400">{t('entry')}</div><div className="text-white font-mono">{signal.entryPoint}</div>
                <div className="text-gray-400">{t('tp1')}</div><div className="text-green-400 font-mono">{signal.takeProfit1}</div>
                <div className="text-gray-400">{t('tp2')}</div><div className="text-green-400 font-mono">{signal.takeProfit2}</div>
                <div className="text-gray-400">{t('tp3')}</div><div className="text-green-400 font-mono">{signal.takeProfit3}</div>
                <div className="text-gray-400">{t('sl')}</div><div className="text-red-400 font-mono">{signal.stopLoss}</div>
            </div>
            <div className="mt-4 pt-3 border-t border-gray-700">
                <p className="text-sm"><span className="font-semibold text-gray-300">{t('status')}: </span><span className={statusColor}>{t(`status_${signal.status}` as keyof typeof translations.en)}</span></p>
                <p className="text-xs text-gray-400 mt-1">{signal.statusDescription}</p>
            </div>
        </div>
    );
};

const PieChartComponent: React.FC<{ data: { name: string, value: number }[] }> = ({ data }) => {
    const COLORS = ['#10B981', '#EF4444'];
    return (
        <div style={{ width: '100%', height: 250 }}>
            <ResponsiveContainer>
                <PieChart>
                    <Pie data={data} cx="50%" cy="50%" labelLine={false} outerRadius={80} fill="#8884d8" dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}>
                        {data.map((entry, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                    </Pie>
                    <Tooltip />
                </PieChart>
            </ResponsiveContainer>
        </div>
    );
};

const AnalysisSkeleton: React.FC = () => (
    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 animate-pulse">
        <div className="h-4 bg-gray-700 rounded w-3/4 mb-4"></div>
        <div className="h-3 bg-gray-700 rounded w-full mb-2"></div>
        <div className="h-3 bg-gray-700 rounded w-5/6 mb-2"></div>
        <div className="h-3 bg-gray-700 rounded w-full mb-4"></div>
        <div className="h-3 bg-gray-700 rounded w-1/2"></div>
    </div>
);


// --- USER PANEL: VIEWS ---

const SignalsView: React.FC<{ userIsVip: boolean; }> = ({ userIsVip }) => {
    const { t } = useLanguage();
    const { signals, marketableSuccessRate } = useData();
    const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
    const [categoryTab, setCategoryTab] = useState<SignalCategory>(SignalCategory.FOREX);
    
    const activeSignals = signals.filter(s => ![SignalStatus.CLOSED_LOSS, SignalStatus.CLOSED_PROFIT, SignalStatus.CANCELED].includes(s.status));
    const historySignals = signals.filter(s => [SignalStatus.CLOSED_LOSS, SignalStatus.CLOSED_PROFIT, SignalStatus.CANCELED].includes(s.status));
    const signalsToShow = (activeTab === 'active' ? activeSignals : historySignals).filter(s => s.category === categoryTab);

    const performanceData = useMemo(() => [
        { name: t('profit'), value: marketableSuccessRate },
        { name: t('loss'), value: 100 - marketableSuccessRate },
    ], [marketableSuccessRate, t]);
    
    return (
        <div className="p-4 space-y-6">
            <div>
                <div className="flex border-b border-gray-700">
                    <button onClick={() => setActiveTab('active')} className={`py-2 px-4 text-lg font-semibold ${activeTab === 'active' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}>{t('activeSignals')}</button>
                    <button onClick={() => setActiveTab('history')} className={`py-2 px-4 text-lg font-semibold ${activeTab === 'history' ? 'border-b-2 border-blue-500 text-white' : 'text-gray-400'}`}>{t('history')}</button>
                </div>
            </div>

            {activeTab === 'active' && (
                <div>
                    <div className="flex space-x-2 mb-4 rtl:space-x-reverse">
                        <button onClick={() => setCategoryTab(SignalCategory.FOREX)} className={`px-4 py-2 rounded-md ${categoryTab === SignalCategory.FOREX ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>{t('forex')}</button>
                        <button onClick={() => setCategoryTab(SignalCategory.CRYPTO)} className={`px-4 py-2 rounded-md ${categoryTab === SignalCategory.CRYPTO ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>{t('crypto')}</button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {signalsToShow.map(signal => <SignalCard key={signal.id} signal={signal} isVip={userIsVip} />)}
                    </div>
                </div>
            )}

            {activeTab === 'history' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                    <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                        <h3 className="text-xl font-bold text-white text-center mb-2">{t('performance')}</h3>
                        <PieChartComponent data={performanceData} />
                    </div>
                    <div className="space-y-4 max-h-96 overflow-y-auto">
                        {historySignals.map(signal => <SignalCard key={signal.id} signal={signal} isVip={true} />)}
                    </div>
                </div>
            )}
        </div>
    );
};

const AnalysisView: React.FC = () => {
    const { t, lang } = useLanguage();
    const { addNotification } = useNotification();
    const [topic, setTopic] = useState('');
    const [analysis, setAnalysis] = useState('');
    const [loading, setLoading] = useState(false);

    const handleGenerate = async () => {
        if (!topic) return;
        setLoading(true);
        setAnalysis('');
        try {
            const result = await generateMarketAnalysis(topic, lang);
            setAnalysis(result);
        } catch (err) {
            addNotification(t('analysisError'), 'error');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 space-y-4">
            <h2 className="text-2xl font-bold text-white">{t('analysis')}</h2>
            <div className="flex flex-col sm:flex-row gap-2">
                <input type="text" value={topic} onChange={(e) => setTopic(e.target.value)} placeholder={t('enterTopic')} className="flex-grow bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
                <button onClick={handleGenerate} disabled={loading || !topic} className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-not-allowed transition-colors">{loading ? t('generating') : t('generateAnalysis')}</button>
            </div>
             {loading && <AnalysisSkeleton />}
            {analysis && (
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700 prose prose-invert max-w-none">
                    <div dangerouslySetInnerHTML={{ __html: analysis.replace(/\n/g, '<br />') }} />
                </div>
            )}
        </div>
    );
};

const BrokersView: React.FC = () => {
    const { t } = useLanguage();
    const { brokers } = useData();
    return (
        <div className="p-4 space-y-4">
            <h2 className="text-2xl font-bold text-white">{t('recommendedBrokers')}</h2>
            <div className="space-y-3">
                {brokers.map(broker => (
                    <div key={broker.name} className="bg-gray-800 p-4 rounded-lg border border-gray-700 flex items-center gap-4">
                        <img src={broker.logo} alt={`${broker.name} logo`} className="w-12 h-12 rounded-full" />
                        <div className="flex-grow">
                            <h3 className="text-lg font-bold text-white">{broker.name}</h3>
                            <p className="text-sm text-gray-400">{broker.description}</p>
                        </div>
                        <a href={broker.referralLink} target="_blank" rel="noopener noreferrer" className="bg-blue-600 text-white font-semibold px-4 py-2 rounded-md hover:bg-blue-700 transition-colors text-sm">Visit</a>
                    </div>
                ))}
            </div>
        </div>
    );
};

const SettingsView: React.FC = () => {
    const { lang, setLang, t } = useLanguage();
    return (
        <div className="p-4 space-y-6">
            <h2 className="text-2xl font-bold text-white">{t('settings')}</h2>
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <h3 className="text-lg font-semibold mb-3">{t('language')}</h3>
                <div className="flex gap-2">
                    <button onClick={() => setLang(Language.EN)} className={`px-4 py-2 rounded-md text-sm ${lang === Language.EN ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>English</button>
                    <button onClick={() => setLang(Language.FA)} className={`px-4 py-2 rounded-md text-sm ${lang === Language.FA ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>فارسی</button>
                    <button onClick={() => setLang(Language.AR)} className={`px-4 py-2 rounded-md text-sm ${lang === Language.AR ? 'bg-blue-600 text-white' : 'bg-gray-700 text-gray-300'}`}>العربية</button>
                </div>
            </div>
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <h3 className="text-lg font-semibold mb-3">{t('notifications')}</h3>
                <div className="space-y-2">
                    {['forexSignals', 'cryptoSignals', 'newsAlerts'].map(item => (
                        <div key={item} className="flex justify-between items-center">
                            <span className="text-gray-300">{t(item as keyof typeof translations.en)}</span>
                            <label className="relative inline-flex items-center cursor-pointer">
                                <input type="checkbox" value="" className="sr-only peer" defaultChecked/>
                                <div className="w-11 h-6 bg-gray-600 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full rtl:peer-checked:after:-translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:start-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-blue-600"></div>
                            </label>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
};


// --- ADMIN PANEL: VIEWS ---

const AdminDashboardView: React.FC = () => {
    const { t } = useLanguage();
    const { users, marketableSuccessRate, setMarketableSuccessRate } = useData();
    const vipUsers = users.filter(u => u.isVip).length;

    const performanceData = useMemo(() => [
        { name: t('profit'), value: marketableSuccessRate },
        { name: t('loss'), value: 100 - marketableSuccessRate },
    ], [marketableSuccessRate, t]);

    return (
        <div className="p-4">
            <h2 className="text-2xl font-bold text-white mb-4">{t('dashboard')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700"><h3 className="text-lg text-gray-400">{t('totalUsers')}</h3><p className="text-3xl font-bold">{users.length}</p></div>
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700"><h3 className="text-lg text-gray-400">{t('vipUsers')}</h3><p className="text-3xl font-bold">{vipUsers}</p></div>
                <div className="bg-gray-800 p-4 rounded-lg border border-gray-700"><h3 className="text-xl font-bold text-white text-center mb-2">{t('performance')}</h3><PieChartComponent data={performanceData} /></div>
                <div className="bg-gray-800 p-6 rounded-lg border border-gray-700">
                    <h3 className="text-lg text-gray-400 mb-3">{t('setMarketingRate')}</h3>
                     <div className="flex items-center gap-4">
                         <input type="range" min="80" max="95" value={marketableSuccessRate} onChange={(e) => setMarketableSuccessRate(Number(e.target.value))} className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer" />
                        <span className="text-xl font-bold text-green-400">{marketableSuccessRate}%</span>
                     </div>
                </div>
            </div>
        </div>
    );
};

const AdminUsersView: React.FC = () => {
    const { t } = useLanguage();
    const { users, updateUser } = useData();
    const { addNotification } = useNotification();
    const [searchTerm, setSearchTerm] = useState('');
    const filteredUsers = users.filter(u => u.email.toLowerCase().includes(searchTerm.toLowerCase()));

    const handleMakeVip = async (userId: number) => {
        // Create a date one month from now
        const expiryDate = new Date();
        expiryDate.setMonth(expiryDate.getMonth() + 1);
        const expiryString = expiryDate.toISOString().split('T')[0];

        await updateUser(userId, { isVip: true, vipExpiry: expiryString });
        addNotification(t('userPromotedToVip'), 'success');
    };

    return (
        <div className="p-4 space-y-4">
            <h2 className="text-2xl font-bold text-white">{t('manageUsers')}</h2>
            <input type="text" placeholder={t('searchUser')} value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full bg-gray-700 text-white border border-gray-600 rounded-md p-2 focus:ring-2 focus:ring-blue-500 focus:outline-none" />
            <div className="bg-gray-800 rounded-lg border border-gray-700 overflow-x-auto">
                <table className="w-full text-sm text-left">
                    <thead className="bg-gray-700/50"><tr><th className="px-4 py-2">{t('email')}</th><th className="px-4 py-2">{t('status')}</th><th className="px-4 py-2">{t('expiryDate')}</th><th className="px-4 py-2">{t('actions')}</th></tr></thead>
                    <tbody>
                        {filteredUsers.map(user => (
                            <tr key={user.id} className="border-t border-gray-700">
                                <td className="px-4 py-2">{user.email}</td>
                                <td className="px-4 py-2">{user.isVip ? <span className="text-yellow-400 font-semibold">{t('vipMember')}</span> : t('free')}</td>
                                <td className="px-4 py-2">{user.vipExpiry || '-'}</td>
                                <td className="px-4 py-2">{!user.isVip && <button onClick={() => handleMakeVip(user.id)} className="bg-green-600 text-white px-3 py-1 rounded-md text-xs hover:bg-green-700">{t('makeVip')}</button>}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

const AdminSignalsView: React.FC = () => {
    const { t } = useLanguage();
    const { signals, addSignal, updateSignal } = useData();
    const { addNotification } = useNotification();
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    const activeSignals = signals.filter(s => ![SignalStatus.CLOSED_LOSS, SignalStatus.CLOSED_PROFIT, SignalStatus.CANCELED].includes(s.status));
    
    const handlePublish = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        
        const formData = new FormData(e.currentTarget);
        const symbol = formData.get('symbol') as string;
        const entryPoint = formData.get('entryPoint') as string;
        const takeProfit1 = formData.get('takeProfit1') as string;
        const stopLoss = formData.get('stopLoss') as string;

        if (!symbol.trim() || !entryPoint.trim() || !takeProfit1.trim() || !stopLoss.trim() || isNaN(Number(entryPoint)) || isNaN(Number(takeProfit1)) || isNaN(Number(stopLoss)) ) {
            addNotification(t('validationError'), 'error');
            return;
        }

        setIsSubmitting(true);
        const newSignalData = {
            symbol,
            category: formData.get('category') as SignalCategory,
            direction: formData.get('direction') as SignalDirection,
            entryPoint: Number(entryPoint),
            takeProfit1: Number(takeProfit1),
            takeProfit2: Number(formData.get('takeProfit2')),
            takeProfit3: Number(formData.get('takeProfit3')),
            stopLoss: Number(stopLoss),
            isVip: formData.get('isVip') === 'vip',
            status: SignalStatus.ACTIVE,
            statusDescription: 'Signal is now active.'
        };
        await addSignal(newSignalData);
        addNotification(t('signalPublished'), 'success');
        e.currentTarget.reset();
        setIsSubmitting(false);
    };
    
    const handleStatusUpdate = async (signalId: number, newStatus: SignalStatus) => {
        await updateSignal(signalId, { status: newStatus });
        addNotification(t('signalStatusUpdated'), 'success');
    };

    return (
        <div className="p-4 space-y-6">
            <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <h3 className="text-xl font-bold mb-4">{t('createSignal')}</h3>
                <form onSubmit={handlePublish} className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <input name="symbol" type="text" placeholder={t('symbol')} className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white" required/>
                     <select name="category" className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white" required>
                        <option value={SignalCategory.FOREX}>{t('forex')}</option>
                        <option value={SignalCategory.CRYPTO}>{t('crypto')}</option>
                    </select>
                    <select name="direction" className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white" required>
                        <option value={SignalDirection.BUY}>{t('direction_BUY')}</option><option value={SignalDirection.SELL}>{t('direction_SELL')}</option><option value={SignalDirection.BUY_LIMIT}>{t('direction_BUY_LIMIT')}</option><option value={SignalDirection.SELL_LIMIT}>{t('direction_SELL_LIMIT')}</option>
                    </select>
                    <input name="entryPoint" type="number" step="any" placeholder={t('entryPoint')} className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white" required/>
                    <input name="takeProfit1" type="number" step="any" placeholder={t('takeProfit1')} className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white" required/>
                    <input name="takeProfit2" type="number" step="any" placeholder={t('takeProfit2')} className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white"/>
                    <input name="takeProfit3" type="number" step="any" placeholder={t('takeProfit3')} className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white"/>
                    <input name="stopLoss" type="number" step="any" placeholder={t('stopLoss')} className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white" required/>
                    <select name="isVip" className="bg-gray-700 p-2 rounded-md border border-gray-600 text-white">
                        <option value="all">{t('allUsers')}</option><option value="vip">{t('vipOnly')}</option>
                    </select>
                    <div className="md:col-span-2">
                        <button type="submit" disabled={isSubmitting} className="w-full bg-blue-600 text-white font-semibold py-2 rounded-md hover:bg-blue-700 disabled:bg-gray-500 disabled:cursor-wait">
                            {isSubmitting ? t('publishing') : t('publishSignal')}
                        </button>
                    </div>
                </form>
            </div>

             <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
                <h3 className="text-xl font-bold mb-4">{t('activeSignalsManagement')}</h3>
                <div className="space-y-4">
                    {activeSignals.length > 0 ? activeSignals.map(s => (
                        <div key={s.id} className="bg-gray-700/50 p-3 rounded-lg">
                            <p className="font-bold">{s.symbol} - {t(`status_${s.status}` as keyof typeof translations.en)}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                <button onClick={() => handleStatusUpdate(s.id, SignalStatus.TP1_HIT)} className="text-xs bg-green-600 px-2 py-1 rounded hover:bg-green-700">{t('tp1')}</button>
                                <button onClick={() => handleStatusUpdate(s.id, SignalStatus.TP2_HIT)} className="text-xs bg-green-600 px-2 py-1 rounded hover:bg-green-700">{t('tp2')}</button>
                                <button onClick={() => handleStatusUpdate(s.id, SignalStatus.TP3_HIT)} className="text-xs bg-green-600 px-2 py-1 rounded hover:bg-green-700">{t('tp3')}</button>
                                <button onClick={() => handleStatusUpdate(s.id, SignalStatus.VALID)} className="text-xs bg-yellow-500 px-2 py-1 rounded hover:bg-yellow-600">{t('set_valid')}</button>
                                <button onClick={() => handleStatusUpdate(s.id, SignalStatus.CANCELED)} className="text-xs bg-gray-500 px-2 py-1 rounded hover:bg-gray-600">{t('set_canceled')}</button>
                                <button onClick={() => handleStatusUpdate(s.id, SignalStatus.CLOSED_LOSS)} className="text-xs bg-red-600 px-2 py-1 rounded hover:bg-red-700">{t('sl')}</button>
                            </div>
                        </div>
                    )) : <p className="text-gray-400 text-center py-4">{t('noActiveSignals')}</p>}
                </div>
            </div>
        </div>
    );
};


// --- LAYOUTS ---

const UserPanel: React.FC<{ user: User }> = ({user}) => {
    const { t, dir } = useLanguage();
    const { logout } = useAuth();
    const [view, setView] = useState('signals');
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isVipModalOpen, setIsVipModalOpen] = useState(false);

    const NavItem: React.FC<{ myView: string; label: string; icon: React.ReactNode, onClick?: () => void }> = ({ myView, label, icon, onClick }) => (
        <button onClick={() => { if(onClick) onClick(); else { setView(myView); setIsSidebarOpen(false); } }} className={`flex items-center w-full px-4 py-3 text-lg rounded-md transition-colors ${view === myView ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>
            {icon}
            <span className={dir === 'rtl' ? 'mr-4' : 'ml-4'}>{label}</span>
        </button>
    );

    const renderView = () => {
        switch (view) {
            case 'signals': return <SignalsView userIsVip={user.isVip} />;
            case 'analysis': return <AnalysisView />;
            case 'brokers': return <BrokersView />;
            case 'settings': return <SettingsView />;
            default: return <SignalsView userIsVip={user.isVip} />;
        }
    };
    
    return (
        <div className={`bg-gray-900 text-white min-h-screen font-sans flex ${dir}`}>
            <VipUpgradeModal isOpen={isVipModalOpen} onClose={() => setIsVipModalOpen(false)} />
            {/* Sidebar */}
            <>
                <div className={`fixed inset-0 bg-black bg-opacity-50 z-30 md:hidden transition-opacity ${isSidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`} onClick={() => setIsSidebarOpen(false)}></div>
                <aside className={`fixed top-0 ${dir === 'rtl' ? 'right-0' : 'left-0'} h-full bg-gray-900 border-gray-700 ${dir === 'rtl' ? 'border-l' : 'border-r'} w-64 text-white p-4 z-40 transform transition-transform md:relative md:translate-x-0 flex flex-col ${isSidebarOpen ? 'translate-x-0' : (dir === 'rtl' ? 'translate-x-full' : '-translate-x-full')}`}>
                    <div>
                        <h1 className="text-2xl font-bold text-center mb-6">{t('appName')}</h1>
                        <div className="bg-gray-800 rounded-lg p-3 mb-6 text-center">
                            <h4 className="text-sm text-gray-400">{t('userStatus')}</h4>
                            {user.isVip ? (<><p className="text-lg font-semibold text-yellow-400">{t('vipMember')}</p><p className="text-xs text-gray-500">{t('expiresOn')}: {user.vipExpiry}</p></>) : (<p className="text-lg font-semibold text-gray-300">{t('free')}</p>)}
                        </div>
                        <nav className="space-y-2">
                            <NavItem myView="signals" label={t('signals')} icon={<ChartIcon />} />
                            <NavItem myView="analysis" label={t('analysis')} icon={<NewsIcon />} />
                            <NavItem myView="brokers" label={t('brokers')} icon={<BriefcaseIcon />} />
                            <NavItem myView="settings" label={t('settings')} icon={<SettingsIcon />} />
                        </nav>
                        {!user.isVip && (
                            <div className="mt-8">
                                <button onClick={() => setIsVipModalOpen(true)} className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 hover:opacity-90 transition-opacity">
                                    <VipIcon /> {t('vip')}
                                </button>
                            </div>
                        )}
                    </div>
                    <div className="mt-auto"><NavItem myView="logout" label={t('logout')} icon={<LogoutIcon />} onClick={logout} /></div>
                </aside>
            </>
            {/* Main Content */}
            <main className="flex-1 flex flex-col">
                <header className="md:hidden bg-gray-900 p-4 border-b border-gray-700 flex items-center">
                    <button onClick={() => setIsSidebarOpen(true)} className="text-white"><MenuIcon /></button>
                    <h1 className="text-xl font-bold text-white mx-auto">{t('appName')}</h1>
                </header>
                <div className="overflow-y-auto flex-1 bg-gray-800/50">{renderView()}</div>
            </main>
        </div>
    );
};

const AdminPanel: React.FC = () => {
    const { t, dir } = useLanguage();
    const { logout } = useAuth();
    const [view, setView] = useState('dashboard');

    const renderView = () => {
        switch (view) {
            case 'dashboard': return <AdminDashboardView />;
            case 'users': return <AdminUsersView />;
            case 'signals': return <AdminSignalsView />;
            default: return <AdminDashboardView />;
        }
    };

    const NavItem: React.FC<{ myView: string; label: string; icon: React.ReactNode, onClick?: () => void }> = ({ myView, label, icon, onClick }) => (
        <button onClick={() => { if(onClick) onClick(); else setView(myView); }} className={`flex items-center w-full px-4 py-3 text-lg rounded-md transition-colors ${view === myView ? 'bg-blue-600 text-white' : 'text-gray-300 hover:bg-gray-700'}`}>
            {icon}<span className={dir === 'rtl' ? 'mr-4' : 'ml-4'}>{label}</span>
        </button>
    );

    return (
        <div className={`bg-gray-900 text-white min-h-screen font-sans flex ${dir}`}>
            <aside className={`h-full bg-gray-900 border-gray-700 ${dir === 'rtl' ? 'border-l' : 'border-r'} w-64 text-white p-4 z-40 hidden md:flex flex-col`}>
                <div>
                    <h1 className="text-2xl font-bold text-center mb-6">{t('adminPanel')}</h1>
                    <nav className="space-y-2">
                        <NavItem myView="dashboard" label={t('dashboard')} icon={<DashboardIcon />} />
                        <NavItem myView="users" label={t('manageUsers')} icon={<UsersIcon />} />
                        <NavItem myView="signals" label={t('manageSignals')} icon={<ChartIcon />} />
                    </nav>
                </div>
                <div className="mt-auto"><NavItem myView="logout" label={t('logout')} icon={<LogoutIcon />} onClick={logout} /></div>
            </aside>
             <main className="flex-1 flex flex-col"><div className="overflow-y-auto flex-1 bg-gray-800/50">{renderView()}</div></main>
        </div>
    );
};

const LoginView: React.FC = () => {
    const { login } = useAuth();
    const { t } = useLanguage();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault(); setError('');
        if (!login(email)) {
            setError(t('invalidCredentials'));
        }
    };
    
    return (
        <div className="bg-gray-900 text-white min-h-screen flex items-center justify-center font-sans">
            <div className="w-full max-w-md p-8 space-y-6 bg-gray-800 rounded-lg shadow-lg border border-gray-700">
                <h1 className="text-3xl font-bold text-center">{t('appName')}</h1>
                <form onSubmit={handleLogin} className="space-y-6">
                    <div>
                        <label htmlFor="email" className="text-sm font-bold text-gray-400 block mb-2">{t('email')}</label>
                        <input type="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none" required placeholder="admin@example.com"/>
                    </div>
                    <div>
                        <label htmlFor="password"  className="text-sm font-bold text-gray-400 block mb-2">{t('password')}</label>
                        <input type="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full p-3 bg-gray-700 border border-gray-600 rounded-md focus:ring-2 focus:ring-blue-500 focus:outline-none" required />
                    </div>
                    {error && <p className="text-red-400 text-sm text-center">{error}</p>}
                    <button type="submit" className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 rounded-md font-semibold transition-colors">{t('login')}</button>
                </form>
            </div>
        </div>
    );
};

const ViewSwitcher: React.FC<{panel: 'user' | 'admin', setPanel: (p: 'user' | 'admin') => void}> = ({ panel, setPanel }) => {
    const { t } = useLanguage();
    return (
        <button onClick={() => setPanel(panel === 'user' ? 'admin' : 'user')} className="fixed bottom-4 right-4 bg-indigo-600 text-white font-semibold py-2 px-4 rounded-full shadow-lg hover:bg-indigo-700 z-50" aria-label={t(panel === 'user' ? 'switchToAdminView' : 'switchToUserView')}>
             {t(panel === 'user' ? 'switchToAdminView' : 'switchToUserView')}
        </button>
    )
}

// --- APP ENTRY POINT ---

const AppContent: React.FC = () => {
    const { currentUser } = useAuth();
    const [panel, setPanel] = useState<'user' | 'admin'>('user');

    useEffect(() => {
        if (!currentUser?.isAdmin) setPanel('user');
    }, [currentUser]);

    if (!currentUser) return <LoginView />;

    const isUserView = panel === 'user' || !currentUser.isAdmin;

    return (
        <div className="relative min-h-screen">
             {isUserView ? <UserPanel user={currentUser} /> : <AdminPanel />}
            {currentUser.isAdmin && <ViewSwitcher panel={panel} setPanel={setPanel} />}
        </div>
    );
};

const App: React.FC = () => {
    return (
        <LanguageProvider>
            <NotificationProvider>
                <DataProvider>
                    <AuthProvider>
                        <AppContent />
                    </AuthProvider>
                </DataProvider>
            </NotificationProvider>
        </LanguageProvider>
    );
};

export default App;
