import type { HistoryEntry, ResultData } from "@/types/factCheck";

const ARCHIVE_KEY = "cekdulu_archive_v1";
const LEGACY_KEY = "searchHistory";
const CHANGE_EVENT = "cekdulu-history-updated";
const MAX_ARCHIVE_ENTRIES = 6;

const EMPTY_LIST: HistoryEntry[] = [];
let memoKey = "";
let memoSnapshot: HistoryEntry[] = EMPTY_LIST;

function notifySubscribers() {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }
}

export function getServerHistorySnapshot(): HistoryEntry[] {
  return EMPTY_LIST;
}

export function getHistorySnapshot(): HistoryEntry[] {
  if (typeof window === "undefined") return EMPTY_LIST;

  const archiveRaw = window.localStorage.getItem(ARCHIVE_KEY) ?? "";
  const legacyRaw = window.localStorage.getItem(LEGACY_KEY) ?? "";
  const combinedKey = `${archiveRaw}::${legacyRaw}`;

  if (combinedKey === memoKey) {
    return memoSnapshot;
  }
  memoKey = combinedKey;

  try {
    if (archiveRaw) {
      const parsed = JSON.parse(archiveRaw);
      if (Array.isArray(parsed)) {
        memoSnapshot = parsed as HistoryEntry[];
        return memoSnapshot;
      }
    }
    if (legacyRaw) {
      const parsedLegacy = JSON.parse(legacyRaw);
      if (Array.isArray(parsedLegacy)) {
        memoSnapshot = parsedLegacy
          .filter((item): item is string => typeof item === "string")
          .map((text) => ({
            text,
            checkedAt: new Date().toISOString(),
          }));
        return memoSnapshot;
      }
    }
  } catch {
    // Ignore malformed localStorage payload
  }

  memoSnapshot = EMPTY_LIST;
  return memoSnapshot;
}

export function subscribeHistoryStore(listener: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  window.addEventListener("storage", listener);
  window.addEventListener(CHANGE_EVENT, listener);
  return () => {
    window.removeEventListener("storage", listener);
    window.removeEventListener(CHANGE_EVENT, listener);
  };
}

function writeArchive(entries: HistoryEntry[]) {
  if (typeof window === "undefined") return;
  const trimmed = entries.slice(0, MAX_ARCHIVE_ENTRIES);
  window.localStorage.setItem(ARCHIVE_KEY, JSON.stringify(trimmed));
  window.localStorage.setItem(
    LEGACY_KEY,
    JSON.stringify(trimmed.map((entry) => entry.text))
  );
  notifySubscribers();
}

export function saveHistoryResult(text: string, result: ResultData) {
  const current = getHistorySnapshot();
  const nextEntry: HistoryEntry = {
    text,
    checkedAt: result.checkedAt || new Date().toISOString(),
    result,
  };
  writeArchive([nextEntry, ...current.filter((item) => item.text !== text)]);
}

export function deleteHistoryEntry(text: string) {
  const current = getHistorySnapshot();
  writeArchive(current.filter((item) => item.text !== text));
}

export function clearHistoryStore() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(ARCHIVE_KEY);
  window.localStorage.removeItem(LEGACY_KEY);
  notifySubscribers();
}
