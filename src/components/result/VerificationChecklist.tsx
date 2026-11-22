"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { BookmarkCheck, Check } from "lucide-react";

interface VerificationChecklistProps {
  tips: string[];
  onNewCheck?: () => void;
}

export default function VerificationChecklist({
  tips,
  onNewCheck,
}: VerificationChecklistProps) {
  const [checkedMap, setCheckedMap] = useState<Record<number, boolean>>({});

  const completedCount = useMemo(
    () => Object.values(checkedMap).filter(Boolean).length,
    [checkedMap]
  );

  const toggleItem = (idx: number) => {
    setCheckedMap((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <aside className="lg:col-span-4 rounded-xl bg-paper-card border border-rule-strong shadow-dossier overflow-hidden">
      <div className="px-5 py-4 border-b border-rule bg-paper/70 flex items-center justify-between gap-2">
        <div>
          <h3 className="font-serif text-lg font-semibold text-ink flex items-center gap-2">
            <BookmarkCheck className="w-4 h-4 text-vermilion" />
            Daftar Periksa Mandiri
          </h3>
          <p className="text-[11px] text-ink-muted mt-0.5">
            Tandai tiap langkah sebelum ikut menyebarkan
          </p>
        </div>

        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-paper-subtle text-ink">
          {completedCount}/{tips.length}
        </span>
      </div>

      <div className="p-4 space-y-2.5">
        {tips.map((tip, idx) => {
          const isChecked = Boolean(checkedMap[idx]);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => toggleItem(idx)}
              className={`w-full text-left flex items-start gap-3 p-3 rounded-lg border transition-all cursor-pointer ${
                isChecked
                  ? "bg-forest/6 border-forest/30"
                  : "bg-paper/50 border-rule hover:border-ink"
              }`}
            >
              <span
                className={`mt-0.5 w-5 h-5 rounded flex items-center justify-center shrink-0 border transition-colors ${
                  isChecked
                    ? "bg-forest border-forest text-paper-card"
                    : "bg-paper-card border-rule-strong text-transparent"
                }`}
              >
                <Check className="w-3.5 h-3.5" />
              </span>
              <span
                className={`text-xs sm:text-[13px] leading-relaxed transition-colors ${
                  isChecked ? "line-through text-ink-muted" : "text-ink-secondary"
                }`}
              >
                {tip}
              </span>
            </button>
          );
        })}

        <AnimatePresence>
          {tips.length > 0 && completedCount === tips.length && (
            <motion.div
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="p-3 rounded-lg bg-forest/10 border border-forest/25 text-xs text-forest font-medium"
            >
              Seluruh langkah verifikasi mandiri telah ditinjau. Terima kasih telah
              membantu menjaga ruang informasi tetap sehat.
            </motion.div>
          )}
        </AnimatePresence>

        {onNewCheck && (
          <button
            type="button"
            onClick={onNewCheck}
            className="w-full mt-2 py-2.5 px-4 rounded-lg border border-rule-strong bg-paper hover:bg-ink hover:text-paper-card hover:border-ink text-xs font-semibold text-ink transition-colors cursor-pointer"
          >
            Periksa Klaim Lainnya
          </button>
        )}
      </div>
    </aside>
  );
}
