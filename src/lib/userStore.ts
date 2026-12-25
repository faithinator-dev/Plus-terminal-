import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { CurrencyMode, Holding, PortfolioState, PriceAlert } from '../types/terminal';
import { DEFAULT_ALERTS, DEFAULT_PORTFOLIO, DEFAULT_WATCHLIST } from '../data/markets';
import { db, handleFirestoreError, OperationType } from './firebase';
import {
  clampTickSpeed,
  MAX_ALERTS_SIZE,
  MAX_EMAIL_LENGTH,
  MAX_MONETARY_VALUE,
  MAX_PHOTO_URL_LENGTH,
  MAX_WATCHLIST_SIZE,
  sanitizeDisplayName,
  sanitizeWatchlist,
  toHoldingDocId,
  VALID_SYMBOL_PATTERN,
} from './validation';

export interface HydratedTerminalData {
  currency: CurrencyMode;
  soundOn: boolean;
  tickSpeed: number;
  watchlist: string[];
  portfolio: PortfolioState;
  alerts: PriceAlert[];
}

export async function ensureUserProfile(user: User): Promise<void> {
  if (!user.email) return;
  const path = `users/${user.uid}/private/profile`;
  const ref = doc(db, 'users', user.uid, 'private', 'profile');

  try {
    const snap = await getDoc(ref);
    const displayName = sanitizeDisplayName(user.displayName, user.email);
    const email = user.email.slice(0, MAX_EMAIL_LENGTH);
    const validPhoto =
      user.photoURL && user.photoURL.length <= MAX_PHOTO_URL_LENGTH ? user.photoURL : undefined;

    if (!snap.exists()) {
      const payload: Record<string, unknown> = {
        uid: user.uid,
        email,
        displayName,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (validPhoto) payload.photoURL = validPhoto;
      await setDoc(ref, payload);
    } else {
      const existing = snap.data();
      const needsUpdate =
        existing.email !== email ||
        existing.displayName !== displayName ||
        (existing.photoURL ?? undefined) !== validPhoto;
      if (needsUpdate) {
        const updatePayload: Record<string, unknown> = {
          email,
          displayName,
          updatedAt: serverTimestamp(),
        };
        if (validPhoto) updatePayload.photoURL = validPhoto;
        await updateDoc(ref, updatePayload);
      }
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function loadOrSeedUserTerminalData(uid: string): Promise<HydratedTerminalData> {
  const statePath = `users/${uid}/terminal/state`;
  const holdingsPath = `users/${uid}/holdings`;
  const alertsPath = `users/${uid}/alerts`;
  const stateRef = doc(db, 'users', uid, 'terminal', 'state');

  let stateSnap;
  try {
    stateSnap = await getDoc(stateRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, statePath);
  }

  if (!stateSnap.exists()) {
    // First-time sign-in: atomically seed default portfolio, watchlist, and alerts once
    const batch = writeBatch(db);
    const seededWatchlist = sanitizeWatchlist(DEFAULT_WATCHLIST);
    batch.set(stateRef, {
      ownerId: uid,
      currency: 'USD',
      soundOn: false,
      tickSpeed: 1500,
      cashUSD: DEFAULT_PORTFOLIO.cashUSD,
      initialEquityUSD: DEFAULT_PORTFOLIO.initialEquityUSD,
      milestoneReached: false,
      watchlist: seededWatchlist,
      updatedAt: serverTimestamp(),
    });

    for (const h of DEFAULT_PORTFOLIO.holdings) {
      const hRef = doc(db, 'users', uid, 'holdings', toHoldingDocId(h.symbol));
      batch.set(hRef, {
        ownerId: uid,
        symbol: h.symbol,
        qty: h.qty,
        avgCostUSD: h.avgCostUSD,
        updatedAt: serverTimestamp(),
      });
    }

    for (const al of DEFAULT_ALERTS) {
      const aRef = doc(db, 'users', uid, 'alerts', String(al.id));
      batch.set(aRef, {
        ownerId: uid,
        id: al.id,
        symbol: al.symbol,
        condition: al.condition,
        target: al.target,
        createdAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, statePath);
    }

    return {
      currency: 'USD',
      soundOn: false,
      tickSpeed: 1500,
      watchlist: seededWatchlist,
      portfolio: DEFAULT_PORTFOLIO,
      alerts: DEFAULT_ALERTS,
    };
  }

  const stateData = stateSnap.data();

  let holdings: Holding[] = [];
  try {
    const q = query(
      collection(db, holdingsPath),
      where('ownerId', '==', uid),
      limit(MAX_WATCHLIST_SIZE)
    );
    const snap = await getDocs(q);
    holdings = snap.docs.map((d) => {
      const data = d.data();
      return {
        symbol: String(data.symbol),
        qty: Number(data.qty),
        avgCostUSD: Number(data.avgCostUSD),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, holdingsPath);
  }

  let alerts: PriceAlert[] = [];
  try {
    const q = query(
      collection(db, alertsPath),
      where('ownerId', '==', uid),
      limit(MAX_ALERTS_SIZE)
    );
    const snap = await getDocs(q);
    alerts = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: Number(data.id),
        symbol: String(data.symbol),
        condition: data.condition === 'BELOW' ? 'BELOW' : 'ABOVE',
        target: Number(data.target),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, alertsPath);
  }

  return {
    currency: stateData.currency === 'NGN' ? 'NGN' : 'USD',
    soundOn: Boolean(stateData.soundOn),
    tickSpeed: clampTickSpeed(Number(stateData.tickSpeed)),
    watchlist: Array.isArray(stateData.watchlist) ? sanitizeWatchlist(stateData.watchlist) : [],
    portfolio: {
      cashUSD: Number(stateData.cashUSD ?? DEFAULT_PORTFOLIO.cashUSD),
      initialEquityUSD: Number(stateData.initialEquityUSD ?? DEFAULT_PORTFOLIO.initialEquityUSD),
      milestoneReached: Boolean(stateData.milestoneReached),
      holdings,
    },
    alerts,
  };
}

export async function updateTerminalField(
  uid: string,
  patch: Partial<{
    currency: CurrencyMode;
    soundOn: boolean;
    tickSpeed: number;
    watchlist: string[];
    cashUSD: number;
    milestoneReached: boolean;
  }>
): Promise<void> {
  const path = `users/${uid}/terminal/state`;
  const ref = doc(db, 'users', uid, 'terminal', 'state');
  const payload: Record<string, unknown> = { updatedAt: serverTimestamp() };

  if (patch.currency !== undefined) payload.currency = patch.currency;
  if (patch.soundOn !== undefined) payload.soundOn = patch.soundOn;
  if (patch.tickSpeed !== undefined) payload.tickSpeed = clampTickSpeed(patch.tickSpeed);
  if (patch.watchlist !== undefined) payload.watchlist = sanitizeWatchlist(patch.watchlist);
  if (patch.cashUSD !== undefined) {
    payload.cashUSD = Math.max(0, Math.min(MAX_MONETARY_VALUE, Number(patch.cashUSD.toFixed(4))));
  }
  if (patch.milestoneReached !== undefined) payload.milestoneReached = patch.milestoneReached;

  try {
    await updateDoc(ref, payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function commitTradeToCloud(
  uid: string,
  nextCashUSD: number,
  holdingToSave: Holding | null,
  symbolToDelete: string | null
): Promise<void> {
  const path = `users/${uid}/terminal/state`;
  const batch = writeBatch(db);

  batch.update(doc(db, 'users', uid, 'terminal', 'state'), {
    cashUSD: Math.max(0, Math.min(MAX_MONETARY_VALUE, Number(nextCashUSD.toFixed(4)))),
    updatedAt: serverTimestamp(),
  });

  if (holdingToSave) {
    batch.set(doc(db, 'users', uid, 'holdings', toHoldingDocId(holdingToSave.symbol)), {
      ownerId: uid,
      symbol: holdingToSave.symbol,
      qty: Number(holdingToSave.qty.toFixed(4)),
      avgCostUSD: Number(Math.max(0, holdingToSave.avgCostUSD).toFixed(6)),
      updatedAt: serverTimestamp(),
    });
  } else if (symbolToDelete) {
    batch.delete(doc(db, 'users', uid, 'holdings', toHoldingDocId(symbolToDelete)));
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function createAlertDoc(uid: string, alert: PriceAlert): Promise<void> {
  const cleanSym = alert.symbol.toUpperCase().trim();
  if (!VALID_SYMBOL_PATTERN.test(cleanSym) || alert.target <= 0) return;

  const path = `users/${uid}/alerts/${alert.id}`;
  const ref = doc(db, 'users', uid, 'alerts', String(alert.id));
  try {
    await setDoc(ref, {
      ownerId: uid,
      id: alert.id,
      symbol: cleanSym,
      condition: alert.condition,
      target: Number(Math.min(100_000_000, alert.target).toFixed(4)),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function deleteAlertDoc(uid: string, alertId: number): Promise<void> {
  const path = `users/${uid}/alerts/${alertId}`;
  try {
    await deleteDoc(doc(db, 'users', uid, 'alerts', String(alertId)));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function resetUserTerminalData(uid: string): Promise<void> {
  const statePath = `users/${uid}/terminal/state`;
  const holdingsPath = `users/${uid}/holdings`;
  const alertsPath = `users/${uid}/alerts`;

  const [hSnap, aSnap] = await Promise.all([
    getDocs(query(collection(db, holdingsPath), where('ownerId', '==', uid), limit(MAX_WATCHLIST_SIZE))),
    getDocs(query(collection(db, alertsPath), where('ownerId', '==', uid), limit(MAX_ALERTS_SIZE))),
  ]);

  const batch = writeBatch(db);
  for (const d of hSnap.docs) batch.delete(d.ref);
  for (const d of aSnap.docs) batch.delete(d.ref);

  batch.update(doc(db, 'users', uid, 'terminal', 'state'), {
    currency: 'USD',
    soundOn: false,
    tickSpeed: 1500,
    cashUSD: DEFAULT_PORTFOLIO.cashUSD,
    initialEquityUSD: DEFAULT_PORTFOLIO.initialEquityUSD,
    milestoneReached: false,
    watchlist: sanitizeWatchlist(DEFAULT_WATCHLIST),
    updatedAt: serverTimestamp(),
  });

  for (const h of DEFAULT_PORTFOLIO.holdings) {
    batch.set(doc(db, 'users', uid, 'holdings', toHoldingDocId(h.symbol)), {
      ownerId: uid,
      symbol: h.symbol,
      qty: h.qty,
      avgCostUSD: h.avgCostUSD,
      updatedAt: serverTimestamp(),
    });
  }

  for (const al of DEFAULT_ALERTS) {
    batch.set(doc(db, 'users', uid, 'alerts', String(al.id)), {
      ownerId: uid,
      id: al.id,
      symbol: al.symbol,
      condition: al.condition,
      target: al.target,
      createdAt: serverTimestamp(),
    });
  }

  try {
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, statePath);
  }
}
