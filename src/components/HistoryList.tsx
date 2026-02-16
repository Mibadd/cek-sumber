import { motion, AnimatePresence } from "framer-motion";
import { History, Trash2 } from "lucide-react";

interface HistoryListProps {
    items: string[];
    onSelect: (text: string) => void;
    onClear: () => void;
}

export default function HistoryList({ items, onSelect, onClear }: HistoryListProps) {
    if (items.length === 0) return null;

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-3 mt-8"
            >
                <div className="flex items-center justify-between px-2">
                    <h3 className="text-sm font-semibold text-slate-500 flex items-center gap-2">
                        <History className="w-4 h-4" />
                        Pencarian Terakhir
                    </h3>
                    <button
                        onClick={onClear}
                        className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1 hover:underline transition-colors"
                    >
                        <Trash2 className="w-3 h-3" /> Hapus Semua
                    </button>
                </div>

                <div className="flex flex-wrap gap-2">
                    {items.map((text, idx) => (
                        <motion.button
                            key={idx}
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            whileHover={{ scale: 1.02, backgroundColor: "#f1f5f9" }}
                            onClick={() => onSelect(text)}
                            className="text-left bg-white/60 backdrop-blur-sm border border-slate-200 text-slate-600 hover:text-blue-700 hover:border-blue-300 px-4 py-2 rounded-xl transition-all duration-200 shadow-sm text-sm max-w-full"
                        >
                            <span className="truncate block max-w-[250px]">{text}</span>
                        </motion.button>
                    ))}
                </div>
            </motion.div>
        </AnimatePresence>
    );
}