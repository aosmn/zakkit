import AsyncStorage from '@react-native-async-storage/async-storage';
import { StoredAppData, ZakahState } from '@/types';
import { generateId } from '@/utils/zakahCalculations';

const LEGACY_KEY = '@zakah_calculator_v1';
const STORAGE_KEY = '@zakah_calculator_v2';
// Prefix for copies of saved data that couldn't be read (see keepUnreadableCopy)
const UNREADABLE_PREFIX = '@zakah_calculator_unreadable_';

export function isLegacyState(obj: unknown): obj is ZakahState {
  if (!obj || typeof obj !== 'object') return false;
  const s = obj as Record<string, unknown>;
  return (
    !('version' in s) &&
    Array.isArray(s.currencyHoldings) &&
    Array.isArray(s.metalHoldings) &&
    Array.isArray(s.payments) &&
    typeof s.priceSettings === 'object'
  );
}

export function isStoredAppData(obj: unknown): obj is StoredAppData {
  if (!obj || typeof obj !== 'object') return false;
  const s = obj as Record<string, unknown>;
  return s.version === 2 && Array.isArray(s.people) && typeof s.activePerson === 'string';
}

function migrateV1ToV2(legacy: ZakahState): StoredAppData {
  const personId = generateId();
  return {
    version: 2,
    activePerson: personId,
    people: [
      {
        id: personId,
        name: 'Me',
        data: {
          currencyHoldings: legacy.currencyHoldings,
          metalHoldings: legacy.metalHoldings,
          payments: legacy.payments,
        },
      },
    ],
    shared: {
      priceSettings: legacy.priceSettings,
      exchangeRates: legacy.exchangeRates,
    },
  };
}

export type LoadResult =
  // Saved data was read (or migrated from v1)
  | { status: 'ok'; data: StoredAppData }
  // Nothing saved yet: a fresh install
  | { status: 'empty' }
  // Saved data exists but couldn't be used. canSave says whether it's safe
  // to start fresh and save over it (true once a copy has been kept).
  | { status: 'unreadable'; canSave: boolean };

// Keep a copy of saved data we couldn't read, so starting fresh never
// destroys it. Returns true if the copy was written.
async function keepUnreadableCopy(raw: string): Promise<boolean> {
  try {
    await AsyncStorage.setItem(`${UNREADABLE_PREFIX}${Date.now()}`, raw);
    return true;
  } catch {
    return false;
  }
}

export async function loadAppData(): Promise<LoadResult> {
  let raw: string | null;
  let legacy: string | null;
  try {
    raw = await AsyncStorage.getItem(STORAGE_KEY);
    legacy = raw ? null : await AsyncStorage.getItem(LEGACY_KEY);
  } catch {
    // Storage couldn't be read at all: never save over it this session
    return { status: 'unreadable', canSave: false };
  }

  // Try v2 first
  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (isStoredAppData(parsed)) return { status: 'ok', data: parsed };
    } catch {
      // fall through
    }
    return { status: 'unreadable', canSave: await keepUnreadableCopy(raw) };
  }

  // Fall back to v1 migration
  if (legacy) {
    try {
      const parsed = JSON.parse(legacy);
      if (isLegacyState(parsed)) {
        const migrated = migrateV1ToV2(parsed);
        await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
        await AsyncStorage.removeItem(LEGACY_KEY);
        return { status: 'ok', data: migrated };
      }
    } catch {
      // fall through
    }
    return { status: 'unreadable', canSave: await keepUnreadableCopy(legacy) };
  }

  return { status: 'empty' };
}

export async function saveAppData(data: StoredAppData): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // silently fail — data will still be in memory
  }
}
