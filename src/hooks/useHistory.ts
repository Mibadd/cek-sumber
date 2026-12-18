import { useMemo, useSyncExternalStore } from "react";

const KEY = "searchHistory";
const LIMIT = 5;
const EMPTY = "[]";

const listeners = new Set<() => void>();
// Cadangan bila penyimpanan browser diblokir
let memory = EMPTY;

function subscribe(listener: () => void) {
    listeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
        listeners.delete(listener);
        window.removeEventListener("storage", listener);
    };
}

function read() {
    try {
        return localStorage.getItem(KEY) ?? EMPTY;
    } catch {
        return memory;
    }
}

function write(items: string[]) {
    memory = JSON.stringify(items);
    try {
        localStorage.setItem(KEY, memory);
    } catch {
        // Penyimpanan penuh atau diblokir
    }
    listeners.forEach((listener) => listener());
}

// Data rusak tidak boleh merusak halaman
function parse(raw: string): string[] {
    try {
        const value: unknown = JSON.parse(raw);
        return Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : [];
    } catch {
        return [];
    }
}

export function useHistory() {
    const raw = useSyncExternalStore(subscribe, read, () => EMPTY);
    const history = useMemo(() => parse(raw), [raw]);

    const addToHistory = (text: string) => write([text, ...parse(read()).filter((h) => h !== text)].slice(0, LIMIT));
    const clearHistory = () => write([]);

    return { history, addToHistory, clearHistory };
}
