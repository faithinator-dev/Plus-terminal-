import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Activity,
  Bot,
  Filter,
  LayoutGrid,
  LogOut,
  Newspaper,
  Search,
  Settings,
  Star,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Asset,
  ChartType,
  CurrencyMode,
  MarketIndex,
  MoversTab,
  NewsArticle,
  PageId,
  PortfolioState,
  PriceAlert,
  TerminalNotification,
  Timeframe,
  ToastItem,
  TradeSide,
} from './types/terminal';
import {
  DEFAULT_ALERTS,
  DEFAULT_PORTFOLIO,
  DEFAULT_WATCHLIST,
  INITIAL_NOTIFICATIONS,
  TICKER_SYMBOLS,
  createInitialAssets,
  createInitialIndices,
} from './data/markets';
import {
  formatAssetPrice,
  formatPortfolioMoney,
  playChime,
  toUSD,
} from './utils/format';
import { useAuth } from './context/AuthContext';
import {
  commitTradeToCloud,
  createAlertDoc,
  deleteAlertDoc,
  loadOrSeedUserTerminalData,
  resetUserTerminalData,
  updateTerminalField,
} from './lib/userStore';
import { ConfettiCanvas } from './components/ConfettiCanvas';
import { LoginScreen } from './components/LoginScreen';
import { LottieIcon } from './components/LottieIcon';
import { StockDetailDrawer } from './components/StockDetailDrawer';
import { CommandPalette } from './components/CommandPalette';
import { TradeModal } from './components/TradeModal';
import { AlertModal } from './components/AlertModal';
import { NewsModal } from './components/NewsModal';
import { MilestoneModal } from './components/MilestoneModal';
import { ToastStack } from './components/ToastStack';
import { DashboardPage } from './components/pages/DashboardPage';
import { MarketsPage } from './components/pages/MarketsPage';
import { ScreenerPage } from './components/pages/ScreenerPage';
import { PortfolioPage } from './components/pages/PortfolioPage';
import { WatchlistPage } from './components/pages/WatchlistPage';
import { NewsPage } from './components/pages/NewsPage';
import { AiAnalystPage } from './components/pages/AiAnalystPage';
import { SettingsPage } from './components/pages/SettingsPage';

const NAV_ITEMS: { id: PageId; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutGrid },
  { id: 'markets', label: 'Markets', icon: TrendingUp },
  { id: 'screener', label: 'Screener', icon: Filter },
  { id: 'portfolio', label: 'Portfolio', icon: Wallet },
  { id: 'watchlist', label: 'Watchlist', icon: Star },
  { id: 'news', label: 'News', icon: Newspaper },
  { id: 'ai', label: 'AI Analyst', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const MOBILE_NAV: { id: PageId; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: 'dashboard', label: 'Home', icon: LayoutGrid },
  { id: 'markets', label: 'Markets', icon: TrendingUp },
  { id: 'screener', label: 'Screen', icon: Filter },
  { id: 'portfolio', label: 'Portfolio', icon: Wallet },
  { id: 'ai', label: 'AI', icon: Bot },
];

export default function App() {
  const { user, authReady, signOutUser } = useAuth();
  const uid = user?.uid ?? null;

  // Core Market Data
  const [indices, setIndices] = useState<MarketIndex[]>(() => createInitialIndices());
  const [assets, setAssets] = useState<Asset[]>(() => createInitialAssets());
  const [tickVersion, setTickVersion] = useState(0);

  // Navigation & Dashboard State
  const [currentPage, setCurrentPage] = useState<PageId>('dashboard');
  const [selectedSymbol, setSelectedSymbol] = useState('NVDA');
  const [timeframe, setTimeframe] = useState<Timeframe>('1D');
  const [chartType, setChartType] = useState<ChartType>('candle');
  const [showMA, setShowMA] = useState(true);
  const [moversTab, setMoversTab] = useState<MoversTab>('gainers');
  const [chartLoading, setChartLoading] = useState(false);

  // Terminal Settings & Cloud Persistence
  const [marketOpen, setMarketOpen] = useState(true);
  const [tickSpeed, setTickSpeed] = useState(1500);
  const [currency, setCurrency] = useState<CurrencyMode>('USD');
  const [soundOn, setSoundOn] = useState<boolean>(false);
  const [watchlist, setWatchlist] = useState<string[]>(DEFAULT_WATCHLIST);
  const [alerts, setAlerts] = useState<PriceAlert[]>(DEFAULT_ALERTS);
  const [portfolio, setPortfolio] = useState<PortfolioState>(DEFAULT_PORTFOLIO);
  const [dataReady, setDataReady] = useState(false);

  // UI Overlays & Feedback
  const [skeletonVisible, setSkeletonVisible] = useState(true);
  const [notifications, setNotifications] = useState<TerminalNotification[]>(INITIAL_NOTIFICATIONS);
  const [notifOpen, setNotifOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [detailSymbol, setDetailSymbol] = useState<string | null>(null);
  const [cmdOpen, setCmdOpen] = useState(false);
  const [tradeModalSym, setTradeModalSym] = useState<string | null>(null);
  const [alertModalSym, setAlertModalSym] = useState<string | null>(null);
  const [readingArticle, setReadingArticle] = useState<NewsArticle | null>(null);
  const [milestoneMsg, setMilestoneMsg] = useState<string | null>(null);
  const [confettiTrigger, setConfettiTrigger] = useState(0);
  const [pendingAiPrompt, setPendingAiPrompt] = useState<string | null>(null);

  // Search State
  const [searchFocused, setSearchFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const searchWrapRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const notifWrapRef = useRef<HTMLDivElement>(null);
  const accountWrapRef = useRef<HTMLDivElement>(null);

  // World Clocks
  const [clocks, setClocks] = useState({ los: '--:--:--', nyc: '--:--:--', ldn: '--:--:--' });

  // Asset Lookup Map
  const assetMap = useMemo(() => {
    const map: Record<string, Asset> = {};
    assets.forEach((a) => {
      map[a.symbol] = a;
    });
    return map;
  }, [assets]);

  // Refs for live tick closure
  const alertsRef = useRef(alerts);
  alertsRef.current = alerts;
  const soundRef = useRef(soundOn);
  soundRef.current = soundOn;
  const portfolioRef = useRef(portfolio);
  portfolioRef.current = portfolio;
  const currencyRef = useRef(currency);
  currencyRef.current = currency;

  const pushToast = useCallback((title: string, message: string, tone: ToastItem['tone'] = 'gold') => {
    const id = Date.now() + Math.floor(Math.random() * 10000);
    setToasts((prev) => [...prev, { id, title, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  // Hydrate per-user state from Firestore when signed in; clear on sign-out
  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      setCurrency('USD');
      setSoundOn(false);
      setTickSpeed(1500);
      setWatchlist(DEFAULT_WATCHLIST);
      setAlerts(DEFAULT_ALERTS);
      setPortfolio(DEFAULT_PORTFOLIO);
      setNotifications(INITIAL_NOTIFICATIONS);
      setCurrentPage('dashboard');
      setAccountOpen(false);
      setDataReady(false);
      return;
    }

    let cancelled = false;
    setSkeletonVisible(true);
    setDataReady(false);

    void loadOrSeedUserTerminalData(uid)
      .then((hydrated) => {
        if (cancelled) return;
        setCurrency(hydrated.currency);
        setSoundOn(hydrated.soundOn);
        setTickSpeed(hydrated.tickSpeed);
        setWatchlist(hydrated.watchlist);
        setPortfolio(hydrated.portfolio);
        setAlerts(hydrated.alerts);
        setDataReady(true);
        window.setTimeout(() => {
          if (!cancelled) setSkeletonVisible(false);
        }, 350);
      })
      .catch((err) => {
        console.error('Failed to hydrate terminal state:', err);
        if (!cancelled) {
          setDataReady(true);
          setSkeletonVisible(false);
          pushToast('Sync Error', 'Could not load cloud portfolio data.', 'red');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [authReady, uid, pushToast]);

  // World Clocks
  useEffect(() => {
    const update = () => {
      const now = new Date();
      const fmt = (tz: string) => now.toLocaleTimeString('en-GB', { timeZone: tz, hour12: false });
      setClocks({
        los: fmt('Africa/Lagos'),
        nyc: fmt('America/New_York'),
        ldn: fmt('Europe/London'),
      });
    };
    update();
    const id = window.setInterval(update, 1000);
    return () => clearInterval(id);
  }, []);

  // Live Market Tick Loop (only active when signed in and hydrated)
  useEffect(() => {
    if (!uid || !dataReady || tickSpeed <= 0 || !marketOpen || skeletonVisible) return;

    const timer = window.setInterval(() => {
      setIndices((prev) =>
        prev.map((idx) => {
          const step = (Math.random() - 0.492) * 0.0024 * idx.price;
          const nextPrice = Math.max(1, idx.price + step);
          const nextChange = idx.change + (step / nextPrice) * 100;
          const last = idx.history[idx.history.length - 1];
          const nextHist = [
            ...idx.history.slice(-34),
            {
              o: last.c,
              h: Math.max(last.c, nextPrice),
              l: Math.min(last.c, nextPrice),
              c: nextPrice,
              v: 500000,
            },
          ];
          return { ...idx, price: nextPrice, change: nextChange, history: nextHist };
        })
      );

      setAssets((prev) => {
        const nextAssets = prev.map((a) => {
          const vol = a.market === 'Crypto' ? 0.0045 : 0.0022;
          const deltaPct = (Math.random() - 0.494) * vol;
          const prevPrice = a.price;
          const nextPrice = Math.max(0.01, a.price * (1 + deltaPct));
          const nextChange = ((nextPrice - a.openPrice) / a.openPrice) * 100;
          const flash: Asset['flash'] =
            nextPrice > prevPrice ? 'flash-up' : nextPrice < prevPrice ? 'flash-down' : '';
          const last = a.history[a.history.length - 1];
          const updatedBar = {
            ...last,
            c: nextPrice,
            h: Math.max(last.h, nextPrice),
            l: Math.min(last.l, nextPrice),
            v: last.v + Math.round(Math.random() * 3500),
          };
          return {
            ...a,
            price: nextPrice,
            change: nextChange,
            volume: a.volume + Math.round(Math.random() * 12000),
            flash,
            history: [...a.history.slice(0, -1), updatedBar],
          };
        });

        // Build lookup for alerts & milestone
        const map: Record<string, Asset> = {};
        nextAssets.forEach((a) => {
          map[a.symbol] = a;
        });

        // Evaluate Price Alerts safely
        const currentAlerts = alertsRef.current;
        if (currentAlerts.length > 0) {
          const remaining: PriceAlert[] = [];
          const triggeredNotifs: TerminalNotification[] = [];
          currentAlerts.forEach((al) => {
            const a = map[al.symbol];
            if (!a) {
              remaining.push(al);
              return;
            }
            const hit =
              (al.condition === 'ABOVE' && a.price >= al.target) ||
              (al.condition === 'BELOW' && a.price <= al.target);
            if (hit) {
              playChime(soundRef.current, 960);
              const msg = `${a.symbol} ${al.condition === 'ABOVE' ? 'crossed above' : 'dropped below'} ${formatAssetPrice(a, al.target)} (Live: ${formatAssetPrice(a)})`;
              pushToast('Price Alert Triggered', msg, al.condition === 'ABOVE' ? 'green' : 'red');
              triggeredNotifs.push({
                id: `al-${Date.now()}-${al.id}`,
                title: `Alert: ${a.symbol}`,
                body: msg,
                time: 'Just now',
                type: 'gold',
              });
            } else {
              remaining.push(al);
            }
          });
          if (triggeredNotifs.length > 0) {
            setAlerts(remaining);
            setNotifications((nPrev) => [...triggeredNotifs, ...nPrev]);
            const remainingIds = new Set(remaining.map((r) => r.id));
            currentAlerts.forEach((al) => {
              if (!remainingIds.has(al.id) && uid) {
                void deleteAlertDoc(uid, al.id).catch(console.error);
              }
            });
          }
        }

        // Evaluate Portfolio Milestone
        const port = portfolioRef.current;
        if (!port.milestoneReached) {
          const investedUSD = port.holdings.reduce((sum, h) => {
            const a = map[h.symbol];
            return a ? sum + toUSD(a, a.price) * h.qty : sum;
          }, 0);
          const totalPnlUSD = port.cashUSD + investedUSD - port.initialEquityUSD;
          if (totalPnlUSD >= 650) {
            setPortfolio((p) => ({ ...p, milestoneReached: true }));
            if (uid) {
              void updateTerminalField(uid, { milestoneReached: true }).catch(console.error);
            }
            setMilestoneMsg(
              `Unrealized terminal gains surpassed ${formatPortfolioMoney(totalPnlUSD, currencyRef.current)}!`
            );
            setConfettiTrigger((c) => c + 1);
          }
        }

        return nextAssets;
      });

      setTickVersion((v) => v + 1);
    }, tickSpeed);

    return () => clearInterval(timer);
  }, [dataReady, marketOpen, pushToast, skeletonVisible, tickSpeed, uid]);

  // Outside Click Handlers for Search & Notifications Popover
  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (searchWrapRef.current && !searchWrapRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (notifWrapRef.current && !notifWrapRef.current.contains(e.target as Node)) {
        setNotifOpen(false);
      }
      if (accountWrapRef.current && !accountWrapRef.current.contains(e.target as Node)) {
        setAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  // Global Keyboard Shortcuts
  useEffect(() => {
    let gPressed = false;
    let gTimer: number | null = null;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCmdOpen((v) => !v);
        return;
      }
      if (e.key === 'Escape') {
        setCmdOpen(false);
        setDetailSymbol(null);
        setTradeModalSym(null);
        setAlertModalSym(null);
        setReadingArticle(null);
        setMilestoneMsg(null);
        setNotifOpen(false);
        return;
      }
      const tag = (document.activeElement?.tagName || '').toUpperCase();
      if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;

      if (e.key === '/') {
        e.preventDefault();
        searchInputRef.current?.focus();
        return;
      }
      if (e.key.toLowerCase() === 'g') {
        gPressed = true;
        if (gTimer) window.clearTimeout(gTimer);
        gTimer = window.setTimeout(() => {
          gPressed = false;
        }, 900);
        return;
      }
      if (gPressed) {
        const k = e.key.toLowerCase();
        if (k === 'd') setCurrentPage('dashboard');
        if (k === 's') setCurrentPage('screener');
        if (k === 'p') setCurrentPage('portfolio');
        gPressed = false;
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      if (gTimer) window.clearTimeout(gTimer);
    };
  }, []);

  const navigateTo = useCallback((page: PageId) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const selectChartStock = useCallback(
    (symbol: string) => {
      if (!assetMap[symbol]) return;
      setSelectedSymbol(symbol);
      if (currentPage !== 'dashboard') setCurrentPage('dashboard');
      setChartLoading(true);
      window.setTimeout(() => setChartLoading(false), 320);
    },
    [assetMap, currentPage]
  );

  const toggleWatchlist = useCallback(
    (symbol: string) => {
      const exists = watchlist.includes(symbol);
      const next = exists ? watchlist.filter((s) => s !== symbol) : [...watchlist, symbol];
      setWatchlist(next);
      if (exists) {
        pushToast('Removed from Watchlist', `${symbol} unpinned.`, 'red');
      } else {
        pushToast('Added to Watchlist', `${symbol} pinned to your watchlist.`, 'gold');
      }
      if (uid) {
        void updateTerminalField(uid, { watchlist: next }).catch(console.error);
      }
    },
    [pushToast, uid, watchlist]
  );

  const toggleCurrency = useCallback(() => {
    const next: CurrencyMode = currency === 'USD' ? 'NGN' : 'USD';
    setCurrency(next);
    pushToast('Currency Switched', `Portfolio valuation now displayed in ${next}`, 'gold');
    if (uid) {
      void updateTerminalField(uid, { currency: next }).catch(console.error);
    }
  }, [currency, pushToast, uid]);

  const toggleMarketSession = useCallback(() => {
    setMarketOpen((prev) => {
      const next = !prev;
      pushToast(
        'Session Changed',
        next ? 'Live simulated feed resumed.' : 'Feed paused (Market Closed).',
        'gold'
      );
      return next;
    });
  }, [pushToast]);

  const toggleSound = useCallback(() => {
    const next = !soundOn;
    setSoundOn(next);
    if (next) playChime(true, 880);
    if (uid) {
      void updateTerminalField(uid, { soundOn: next }).catch(console.error);
    }
  }, [soundOn, uid]);

  const handleTickSpeedChange = useCallback(
    (ms: number) => {
      setTickSpeed(ms);
      if (uid) {
        void updateTerminalField(uid, { tickSpeed: ms }).catch(console.error);
      }
      pushToast(
        'Feed Cadence Updated',
        ms ? `Tick interval set to ${ms / 1000}s` : 'Live feed paused',
        'gold'
      );
    },
    [pushToast, uid]
  );

  const executeTrade = useCallback(
    (symbol: string, side: TradeSide, qty: number): boolean => {
      if (!qty || qty <= 0) {
        pushToast('Invalid Quantity', 'Enter a positive quantity.', 'red');
        return false;
      }
      const asset = assetMap[symbol];
      if (!asset) return false;
      const unitUSD = toUSD(asset, asset.price);
      const totalUSD = unitUSD * qty;

      if (side === 'BUY') {
        if (totalUSD > portfolio.cashUSD) {
          pushToast(
            'Insufficient Buying Power',
            `Need ${formatPortfolioMoney(totalUSD, currency)} cash.`,
            'red'
          );
          return false;
        }
        const existing = portfolio.holdings.find((h) => h.symbol === symbol);
        const updatedHolding = existing
          ? {
              ...existing,
              qty: +(existing.qty + qty).toFixed(4),
              avgCostUSD: (existing.avgCostUSD * existing.qty + totalUSD) / (existing.qty + qty),
            }
          : { symbol, qty: +qty.toFixed(4), avgCostUSD: unitUSD };
        const nextCash = Math.max(0, portfolio.cashUSD - totalUSD);
        setPortfolio((prev) => ({
          ...prev,
          cashUSD: nextCash,
          holdings: existing
            ? prev.holdings.map((h) => (h.symbol === symbol ? updatedHolding : h))
            : [...prev.holdings, updatedHolding],
        }));
        if (uid) {
          void commitTradeToCloud(uid, nextCash, updatedHolding, null).catch(console.error);
        }
      } else {
        const existing = portfolio.holdings.find((h) => h.symbol === symbol);
        if (!existing || existing.qty < qty) {
          pushToast('Insufficient Shares', `You do not hold ${qty} ${symbol}.`, 'red');
          return false;
        }
        const nextQty = +(existing.qty - qty).toFixed(4);
        const nextCash = portfolio.cashUSD + totalUSD;
        const holdingToSave = nextQty > 0 ? { ...existing, qty: nextQty } : null;
        setPortfolio((prev) => ({
          ...prev,
          cashUSD: nextCash,
          holdings: prev.holdings
            .map((h) => (h.symbol === symbol ? { ...h, qty: nextQty } : h))
            .filter((h) => h.qty > 0),
        }));
        if (uid) {
          void commitTradeToCloud(
            uid,
            nextCash,
            holdingToSave,
            holdingToSave ? null : symbol
          ).catch(console.error);
        }
      }

      playChime(soundOn, 740);
      pushToast('Order Executed', `${side} ${qty} ${symbol} filled`, 'green');
      return true;
    },
    [assetMap, currency, portfolio.cashUSD, portfolio.holdings, pushToast, soundOn, uid]
  );

  const savePriceAlert = useCallback(
    (symbol: string, condition: 'ABOVE' | 'BELOW', target: number) => {
      const nextAlert: PriceAlert = { id: Date.now(), symbol, condition, target };
      setAlerts((prev) => [...prev, nextAlert]);
      if (uid) {
        void createAlertDoc(uid, nextAlert).catch(console.error);
      }
      pushToast('Alert Armed', `Monitoring ${symbol} ${condition.toLowerCase()} ${target}`, 'gold');
    },
    [pushToast, uid]
  );

  const deleteAlert = useCallback(
    (id: number) => {
      setAlerts((prev) => prev.filter((x) => x.id !== id));
      if (uid) {
        void deleteAlertDoc(uid, id).catch(console.error);
      }
    },
    [uid]
  );

  const resetTerminal = useCallback(() => {
    setCurrency('USD');
    setSoundOn(false);
    setTickSpeed(1500);
    setWatchlist(DEFAULT_WATCHLIST);
    setAlerts(DEFAULT_ALERTS);
    setPortfolio(DEFAULT_PORTFOLIO);
    setNotifications(INITIAL_NOTIFICATIONS);
    if (uid) {
      void resetUserTerminalData(uid).catch(console.error);
    }
    pushToast('Account Reset', 'Portfolio, watchlist & alerts restored to defaults.', 'gold');
  }, [pushToast, uid]);

  const handleSignOut = useCallback(() => {
    setAccountOpen(false);
    void signOutUser();
  }, [signOutUser]);

  const handleAskAi = useCallback((symbol: string) => {
    setCurrentPage('ai');
    setPendingAiPrompt(`Analyse ${symbol}`);
  }, []);

  const searchMatches = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    return assets
      .filter((a) => !term || a.symbol.toLowerCase().includes(term) || a.name.toLowerCase().includes(term))
      .slice(0, 10);
  }, [assets, searchQuery]);

  const activeNavIndex = Math.max(0, NAV_ITEMS.findIndex((item) => item.id === currentPage));

  if (!authReady) {
    return (
      <div className="min-h-screen w-full bg-[#04060c] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-[42px] h-[42px] rounded-[12px] bg-[#f5c451]/[0.15] border border-[#f5c451]/40 grid place-items-center animate-pulse">
            <Activity size={21} className="text-[#f5c451]" />
          </div>
          <div className="text-[12px] text-[#94a3b8] tracking-[0.06em] font-semibold">
            Loading Pulse Terminal…
          </div>
        </div>
      </div>
    );
  }

  if (!user) {
    return <LoginScreen />;
  }

  const userDisplayName = user.displayName || user.email?.split('@')[0] || 'Trader';
  const userEmail = user.email || '';
  const userInitials = userDisplayName
    .split(' ')
    .map((p) => p[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  return (
    <div className="min-h-screen w-full flex">
      <div className="ambient-bg" />
      <div className="grid-overlay" />
      <ConfettiCanvas trigger={confettiTrigger} />

      {/* Initial 1-Second Skeleton Handoff Overlay */}
      <div
        className={`fixed inset-0 left-0 md:left-[72px] lg:left-[240px] top-[98px] bg-[#04060c] z-30 p-[22px] grid gap-4 transition-all duration-400 ${skeletonVisible ? 'opacity-100 visible' : 'opacity-0 invisible pointer-events-none'}`}
      >
        <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3.5 h-[105px]">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton-box" />
          ))}
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4 h-[420px]">
          <div className="skeleton-box" />
          <div className="skeleton-box" />
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-[1.6fr_1fr] gap-4 h-[210px]">
          <div className="skeleton-box" />
          <div className="skeleton-box" />
        </div>
      </div>

      {/* ================= LEFT SIDEBAR ================= */}
      <aside className="hidden md:flex fixed top-0 left-0 bottom-0 w-[72px] lg:w-[240px] bg-[#060a14]/[0.86] backdrop-blur-2xl border-r border-white/[0.075] flex-col z-40 transition-[width] duration-300">
        <button
          type="button"
          onClick={() => navigateTo('dashboard')}
          className="px-2 lg:px-[18px] py-4 border-b border-white/[0.075] flex items-center justify-center lg:justify-start gap-3 cursor-pointer text-left"
        >
          <div className="w-[38px] h-[38px] rounded-[11px] bg-gradient-to-br from-[#f5c451]/[0.22] to-[#00f59b]/[0.14] border border-[#f5c451]/40 grid place-items-center shadow-[0_0_22px_rgba(245,196,81,0.16)] shrink-0">
            <Activity size={20} className="text-[#f5c451]" strokeWidth={2.3} />
          </div>
          <div className="hidden lg:block min-w-0">
            <div className="font-extrabold text-[14px] tracking-[0.08em] text-[#f4f7fb] leading-tight whitespace-nowrap">
              PULSE TERMINAL
            </div>
            <div className="text-[10px] text-[#f5c451] tracking-[0.04em] mt-0.5 font-medium whitespace-nowrap">
              Markets. Intelligence. Speed.
            </div>
          </div>
        </button>

        <nav className="relative px-2.5 py-3.5 flex-1 flex flex-col gap-1 overflow-y-auto">
          <div
            className="absolute left-2.5 right-2.5 h-[42px] rounded-[11px] bg-gradient-to-r from-[#f5c451]/[0.16] to-[#f5c451]/[0.03] border border-[#f5c451]/[0.28] shadow-[0_4px_18px_rgba(245,196,81,0.08)] pointer-events-none z-0 transition-transform duration-300"
            style={{
              transform: `translateY(${activeNavIndex * 46}px)`,
              transitionTimingFunction: 'cubic-bezier(0.34, 1.56, 0.64, 1)',
            }}
          />
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = currentPage === item.id;
            const badge =
              item.id === 'markets'
                ? assets.length
                : item.id === 'watchlist'
                  ? watchlist.length
                  : null;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigateTo(item.id)}
                title={item.label}
                className={`relative z-10 flex items-center justify-center lg:justify-start gap-3 h-[42px] px-0 lg:px-[13px] rounded-[11px] text-[13.5px] cursor-pointer w-full text-left transition-colors ${active ? 'text-[#f5c451] font-semibold' : 'text-[#94a3b8] font-medium hover:text-[#f4f7fb]'}`}
              >
                <Icon size={18} />
                <span className="hidden lg:inline whitespace-nowrap">{item.label}</span>
                {badge !== null && (
                  <span
                    className={`hidden lg:inline ml-auto mono text-[10.5px] ${active ? 'text-[#f5c451]' : 'text-[#64748b]'}`}
                  >
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        <div className="p-3.5 border-t border-white/[0.075]">
          <button
            type="button"
            onClick={() => setCmdOpen(true)}
            className="w-full flex items-center justify-center lg:justify-between px-2 lg:px-3 py-2.5 rounded-[10px] bg-white/[0.03] border border-white/[0.075] text-[11.5px] text-[#94a3b8] cursor-pointer hover:border-[#f5c451]/[0.35] hover:bg-[#f5c451]/[0.05] transition-colors"
          >
            <span className="hidden lg:inline whitespace-nowrap">Command Search</span>
            <kbd>Ctrl+K</kbd>
          </button>
        </div>
      </aside>

      {/* ================= WORKSPACE ================= */}
      <div className="flex-1 md:ml-[72px] lg:ml-[240px] flex flex-col min-w-0 pb-[66px] md:pb-0 transition-[margin-left] duration-300">
        {/* Top Bar */}
        <header className="sticky top-0 z-35 h-[62px] bg-[#060a14]/[0.78] backdrop-blur-xl border-b border-white/[0.075] flex items-center justify-between gap-3 px-3 md:px-[22px]">
          <div
            ref={searchWrapRef}
            className={`relative transition-[width] duration-300 ${searchFocused ? 'w-[240px] sm:w-[340px] lg:w-[420px]' : 'w-[175px] sm:w-[240px] lg:w-[280px]'}`}
          >
            <div
              className={`flex items-center gap-2 h-[38px] px-3 rounded-[10px] border transition-all ${searchFocused ? 'bg-[#0c1222]/[0.96] border-[#f5c451]/[0.45] shadow-[0_0_0_3px_rgba(245,196,81,0.1),0_16px_35px_rgba(0,0,0,0.55)]' : 'bg-white/[0.045] border-white/[0.075]'}`}
            >
              <Search size={15} className="text-[#64748b] shrink-0" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search 125+ tickers, NGX..."
                className="flex-1 bg-transparent border-0 outline-none text-[#f4f7fb] placeholder:text-[#64748b] text-[13px] min-w-0"
                autoComplete="off"
              />
              <kbd className="!text-[10px] hidden sm:inline">/</kbd>
            </div>

            {searchFocused && (
              <div className="absolute top-[calc(100%+8px)] left-0 right-0 max-h-[380px] overflow-y-auto bg-[#0a0f1c]/[0.97] backdrop-blur-2xl border border-white/[0.08] rounded-[14px] shadow-[0_24px_60px_rgba(0,0,0,0.72)] p-1.5 z-[60]">
                {searchMatches.length === 0 ? (
                  <div className="muted p-3 text-center text-[12.5px]">No matching assets</div>
                ) : (
                  searchMatches.map((a) => (
                    <button
                      type="button"
                      key={a.symbol}
                      onClick={() => {
                        setDetailSymbol(a.symbol);
                        setSearchFocused(false);
                      }}
                      className="w-full flex items-center justify-between px-2.5 py-2 rounded-[9px] text-left cursor-pointer hover:bg-white/[0.06] transition-colors"
                    >
                      <div className="truncate pr-2">
                        <span className="mono font-bold">{a.symbol}</span>{' '}
                        <span className="muted text-[12px]">{a.name}</span>
                      </div>
                      <div className={`mono text-[12px] shrink-0 ${a.change >= 0 ? 'pos' : 'neg'}`}>
                        {formatAssetPrice(a)} ({a.change >= 0 ? '+' : ''}
                        {a.change.toFixed(2)}%)
                      </div>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          <div className="flex items-center gap-2.5 md:gap-3.5 shrink-0">
            <button
              type="button"
              onClick={toggleMarketSession}
              title="Click to toggle simulated market session"
              className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full border text-[11px] font-bold tracking-[0.06em] cursor-pointer whitespace-nowrap shrink-0 transition-colors ${marketOpen ? 'bg-[#00f59b]/[0.08] border-[#00f59b]/[0.24] text-[#00f59b]' : 'bg-[#ff3b5c]/[0.08] border-[#ff3b5c]/[0.24] text-[#ff3b5c]'}`}
            >
              <span className="pulse-dot" />
              <span className="hidden sm:inline">{marketOpen ? 'MARKETS OPEN' : 'MARKETS CLOSED'}</span>
            </button>

            <div className="hidden xl:flex items-center gap-3 px-3 py-1.5 rounded-[10px] bg-white/[0.03] border border-white/[0.075] text-[11px]">
              <div className="flex items-center gap-1.5">
                <span className="text-[#64748b] font-semibold">LOS</span>
                <span className="mono text-[#f4f7fb]">{clocks.los}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#64748b] font-semibold">NYC</span>
                <span className="mono text-[#f4f7fb]">{clocks.nyc}</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-[#64748b] font-semibold">LDN</span>
                <span className="mono text-[#f4f7fb]">{clocks.ldn}</span>
              </div>
            </div>

            <div ref={notifWrapRef} className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notifications"
                className="icon-btn"
              >
                <LottieIcon name="notifBell" loop className="w-[22px] h-[22px]" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#ff3b5c] text-white mono text-[10px] font-bold grid place-items-center shadow-[0_0_10px_rgba(255,59,92,0.6)]">
                    {notifications.length}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="fixed top-[66px] right-3 md:right-[22px] w-[min(340px,calc(100vw-24px))] max-h-[420px] bg-[#0a0f1c]/[0.96] backdrop-blur-2xl border border-white/[0.08] rounded-[16px] shadow-[0_24px_60px_rgba(0,0,0,0.72)] z-[65] flex flex-col overflow-hidden">
                  <div className="px-4 py-3 border-b border-white/[0.075] flex justify-between items-center">
                    <span className="font-bold text-[13px]">Terminal Alerts</span>
                    <button
                      type="button"
                      onClick={() => setNotifications([])}
                      className="btn-ghost !py-1 !px-2.5 !text-[11px]"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="p-2 overflow-y-auto flex flex-col gap-1.5">
                    {notifications.length === 0 ? (
                      <div className="muted p-4 text-center text-[12px]">All alerts cleared.</div>
                    ) : (
                      notifications.slice(0, 12).map((n) => (
                        <div
                          key={n.id}
                          className="p-2.5 rounded-[10px] bg-white/[0.03] border border-white/[0.075]"
                        >
                          <div className="flex justify-between text-[12px] font-bold gap-2">
                            <span>{n.title}</span>
                            <span className="muted font-normal text-[10.5px] shrink-0">{n.time}</span>
                          </div>
                          <div className="muted text-[11.5px] mt-0.5">{n.body}</div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            <div ref={accountWrapRef} className="relative">
              <button
                type="button"
                onClick={() => setAccountOpen((v) => !v)}
                title={userEmail}
                className="flex items-center gap-2 p-1 sm:pr-2.5 rounded-full border border-white/[0.075] bg-white/[0.03] hover:border-[#f5c451]/[0.35] cursor-pointer transition-colors shrink-0"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={userDisplayName}
                    referrerPolicy="no-referrer"
                    className="w-[30px] h-[30px] rounded-full object-cover border border-[#f5c451]/40"
                  />
                ) : (
                  <div className="w-[30px] h-[30px] rounded-full bg-gradient-to-br from-[#f5c451] to-[#b45309] text-[#04060c] font-extrabold text-[11px] grid place-items-center">
                    {userInitials || 'PT'}
                  </div>
                )}
                <span className="hidden sm:inline text-[12px] font-semibold whitespace-nowrap max-w-[120px] truncate">
                  {userDisplayName.split(' ')[0]}
                </span>
              </button>

              {accountOpen && (
                <div className="absolute right-0 top-[calc(100%+8px)] w-[240px] bg-[#0a0f1c]/[0.97] backdrop-blur-2xl border border-white/[0.08] rounded-[14px] shadow-[0_24px_60px_rgba(0,0,0,0.72)] p-2 z-[65]">
                  <div className="px-2.5 py-2 border-b border-white/[0.075] mb-1.5">
                    <div className="text-[13px] font-bold truncate">{userDisplayName}</div>
                    <div className="text-[11px] text-[#94a3b8] truncate">{userEmail}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigateTo('portfolio');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[9px] text-[12.5px] text-left hover:bg-white/[0.06] cursor-pointer"
                  >
                    <Wallet size={15} className="text-[#f5c451]" />
                    <span>Portfolio</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAccountOpen(false);
                      navigateTo('settings');
                    }}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[9px] text-[12.5px] text-left hover:bg-white/[0.06] cursor-pointer"
                  >
                    <Settings size={15} className="text-[#94a3b8]" />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    className="w-full flex items-center gap-2.5 px-2.5 py-2 rounded-[9px] text-[12.5px] text-left text-[#ff8fa3] hover:bg-[#ff3b5c]/[0.12] cursor-pointer mt-1"
                  >
                    <LogOut size={15} />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Scrolling Live Ticker Tape */}
        <div className="ticker-bar h-[36px] bg-[#04070f]/[0.85] border-b border-white/[0.075] overflow-hidden flex items-center relative">
          <div className="ticker-track">
            {[...TICKER_SYMBOLS, ...TICKER_SYMBOLS].map((sym, i) => {
              const a = assetMap[sym];
              if (!a) return null;
              const isPos = a.change >= 0;
              return (
                <button
                  type="button"
                  key={`${sym}-${i}`}
                  onClick={() => selectChartStock(sym)}
                  className="inline-flex items-center gap-2 px-[18px] h-[36px] border-r border-white/[0.06] text-[12px] cursor-pointer whitespace-nowrap hover:bg-white/[0.05] transition-colors"
                >
                  <span className="mono font-bold">{a.symbol}</span>
                  <span className="mono">{formatAssetPrice(a)}</span>
                  <span className={`mono ${isPos ? 'pos' : 'neg'}`}>
                    {isPos ? '+' : ''}
                    {a.change.toFixed(2)}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Content Pages */}
        <main className="p-3 md:p-[20px_22px_44px] max-w-[1680px] w-full mx-auto">
          {currentPage === 'dashboard' && (
            <DashboardPage
              indices={indices}
              assets={assets}
              assetMap={assetMap}
              selectedSymbol={selectedSymbol}
              timeframe={timeframe}
              chartType={chartType}
              showMA={showMA}
              moversTab={moversTab}
              watchlist={watchlist}
              chartLoading={chartLoading}
              tickVersion={tickVersion}
              onSelectChartStock={selectChartStock}
              onOpenStockDetail={(sym) => setDetailSymbol(sym)}
              onToggleWatchlist={toggleWatchlist}
              onTimeframeChange={setTimeframe}
              onChartTypeChange={setChartType}
              onToggleMA={() => setShowMA((v) => !v)}
              onMoversTabChange={setMoversTab}
            />
          )}

          {currentPage === 'markets' && (
            <MarketsPage
              assets={assets}
              watchlist={watchlist}
              onOpenStockDetail={(sym) => setDetailSymbol(sym)}
              onToggleWatchlist={toggleWatchlist}
            />
          )}

          {currentPage === 'screener' && (
            <ScreenerPage
              assets={assets}
              onOpenStockDetail={(sym) => setDetailSymbol(sym)}
              onOpenTradeModal={(sym) => setTradeModalSym(sym)}
            />
          )}

          {currentPage === 'portfolio' && (
            <PortfolioPage
              assetMap={assetMap}
              portfolio={portfolio}
              currency={currency}
              onToggleCurrency={toggleCurrency}
              onOpenTradeModal={(sym) => setTradeModalSym(sym || selectedSymbol)}
              onOpenStockDetail={(sym) => setDetailSymbol(sym)}
            />
          )}

          {currentPage === 'watchlist' && (
            <WatchlistPage
              watchlist={watchlist}
              alerts={alerts}
              assetMap={assetMap}
              onOpenStockDetail={(sym) => setDetailSymbol(sym)}
              onToggleWatchlist={toggleWatchlist}
              onOpenAlertModal={(sym) => setAlertModalSym(sym || selectedSymbol)}
              onDeleteAlert={deleteAlert}
            />
          )}

          {currentPage === 'news' && <NewsPage onOpenArticle={setReadingArticle} />}

          {currentPage === 'ai' && (
            <AiAnalystPage
              assets={assets}
              assetMap={assetMap}
              selectedSymbol={selectedSymbol}
              portfolio={portfolio}
              currency={currency}
              pendingPrompt={pendingAiPrompt}
              onClearPendingPrompt={() => setPendingAiPrompt(null)}
              onSelectChartStock={selectChartStock}
              onOpenTradeModal={(sym) => setTradeModalSym(sym)}
            />
          )}

          {currentPage === 'settings' && (
            <SettingsPage
              soundOn={soundOn}
              currency={currency}
              tickSpeed={tickSpeed}
              userName={userDisplayName}
              userEmail={userEmail}
              onToggleSound={toggleSound}
              onToggleCurrency={toggleCurrency}
              onTickSpeedChange={handleTickSpeedChange}
              onResetTerminal={resetTerminal}
              onSignOut={handleSignOut}
            />
          )}
        </main>
      </div>

      {/* Mobile Bottom Navigation */}
      <nav className="flex md:hidden fixed bottom-0 left-0 right-0 h-[62px] bg-[#060a14]/[0.94] backdrop-blur-xl border-t border-white/[0.075] z-50 justify-around items-center px-1">
        {MOBILE_NAV.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => navigateTo(item.id)}
              className={`flex flex-col items-center gap-[3px] text-[10px] font-semibold py-1.5 px-2 cursor-pointer ${active ? 'text-[#f5c451]' : 'text-[#64748b]'}`}
            >
              <Icon size={18} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Overlays, Drawers & Modals */}
      <StockDetailDrawer
        asset={detailSymbol ? assetMap[detailSymbol] || null : null}
        starred={detailSymbol ? watchlist.includes(detailSymbol) : false}
        onClose={() => setDetailSymbol(null)}
        onLoadChart={selectChartStock}
        onTrade={(sym) => setTradeModalSym(sym)}
        onToggleWatchlist={toggleWatchlist}
        onAskAi={handleAskAi}
      />

      <CommandPalette
        open={cmdOpen}
        assets={assets}
        onClose={() => setCmdOpen(false)}
        onNavigate={navigateTo}
        onOpenStockDetail={(sym) => setDetailSymbol(sym)}
        onToggleCurrency={toggleCurrency}
      />

      <TradeModal
        open={tradeModalSym !== null}
        initialSymbol={tradeModalSym || selectedSymbol}
        assets={assets}
        assetMap={assetMap}
        currency={currency}
        onClose={() => setTradeModalSym(null)}
        onExecute={executeTrade}
      />

      <AlertModal
        open={alertModalSym !== null}
        initialSymbol={alertModalSym || selectedSymbol}
        assets={assets}
        assetMap={assetMap}
        onClose={() => setAlertModalSym(null)}
        onSave={savePriceAlert}
      />

      <NewsModal
        article={readingArticle}
        onClose={() => setReadingArticle(null)}
        onInspectTicker={(sym) => setDetailSymbol(sym)}
      />

      <MilestoneModal message={milestoneMsg} onClose={() => setMilestoneMsg(null)} />

      <ToastStack toasts={toasts} />
    </div>
  );
}
