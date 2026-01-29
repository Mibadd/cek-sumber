"use client";

import { motion } from "framer-motion";
import { AlertTriangle, CheckCircle, Info, ExternalLink, FileText } from "lucide-react";

export type RiskData = {
    level: string;
    score: number;
    reasons: string[];
};

export type SourceData = {
    url: string;
    category: string;
    domain: string;
    relevanceScore: number;
    title: string;
    snippet: string;
};

export type ResultData = {
    claim: string;
    risk: RiskData;
    sources: SourceData[];
    tips: string[];
};

type Props = { data: ResultData };

const container = {
    hidden: { opacity: 0 },
    show: {
        opacity: 1,
        transition: { staggerChildren: 0.1 }
    }
};

const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 }
};

export default function ResultPanel({ data }: Props) {
    const isHighRisk = data.risk.level === 'tinggi';
    const isMediumRisk = data.risk.level === 'sedang';

    const bgTheme = isHighRisk ? "bg-red-50" : isMediumRisk ? "bg-yellow-50" : "bg-emerald-50";
    const borderTheme = isHighRisk ? "border-red-200" : isMediumRisk ? "border-yellow-200" : "border-emerald-200";
    const textTheme = isHighRisk ? "text-red-700" : isMediumRisk ? "text-yellow-700" : "text-emerald-700";

    return (
        <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="mt-8 space-y-6"
        >
            {/* Kartu Klaim */}
            <motion.div variants={item} className="rounded-2xl border bg-white p-6 shadow-sm relative overflow-hidden">
                <div className="absolute top-0 left-0 w-1 h-full bg-blue-500"></div>
                <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-50 rounded-lg shrink-0">
                        <FileText className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                        <div className="text-sm font-semibold text-slate-400 uppercase tracking-wider mb-1">Inti Klaim</div>
                        {/* PERBAIKAN DI SINI: Menggunakan &ldquo; dan &rdquo; */}
                        <div className="text-lg font-medium text-slate-900 leading-relaxed">&ldquo;{data.claim}&rdquo;</div>
                    </div>
                </div>
            </motion.div>

            {/* Kartu Risiko */}
            <motion.div variants={item} className={`rounded-2xl border p-6 shadow-sm ${bgTheme} ${borderTheme}`}>
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg bg-white/60 shadow-sm ${textTheme}`}>
                            {isHighRisk ? <AlertTriangle className="w-6 h-6" /> : <CheckCircle className="w-6 h-6" />}
                        </div>
                        <div>
                            <div className="text-sm font-semibold opacity-70 uppercase tracking-wider">Tingkat Risiko</div>
                            <div className={`text-2xl font-bold capitalize ${textTheme}`}>
                                {data.risk.level}
                            </div>
                        </div>
                    </div>

                    <div className="w-full md:w-1/2">
                        <div className="flex justify-between text-xs font-medium mb-1 opacity-70">
                            <span>Aman</span>
                            <span>Bahaya</span>
                        </div>
                        <div className="h-3 w-full bg-white/50 rounded-full overflow-hidden shadow-inner">
                            <motion.div
                                initial={{ width: 0 }}
                                animate={{ width: `${data.risk.score}%` }}
                                transition={{ duration: 1, ease: "easeOut" }}
                                // PASTIKAN INI bg-linear-to-r
                                className={`h-full rounded-full ${isHighRisk ? "bg-linear-to-r from-red-400 to-red-600" :
                                    isMediumRisk ? "bg-linear-to-r from-yellow-400 to-orange-500" :
                                        "bg-linear-to-r from-emerald-400 to-emerald-600"
                                    }`}
                            />
                        </div>
                        <div className="text-right text-xs font-bold mt-1 opacity-80">{data.risk.score}/100</div>
                    </div>
                </div>

                <div className="bg-white/60 rounded-xl p-4 backdrop-blur-sm">
                    <ul className="space-y-2">
                        {data.risk.reasons.map((r, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-slate-700">
                                <span className={`mt-1.5 w-1.5 h-1.5 rounded-full shrink-0 ${isHighRisk ? "bg-red-500" : "bg-emerald-500"}`}></span>
                                <span>{r}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            </motion.div>

            {/* Kartu Sumber */}
            <motion.div variants={item} className="space-y-4">
                <div className="flex items-center gap-2 text-slate-900 font-semibold px-1">
                    <Info className="w-5 h-5 text-blue-600" />
                    <h3>Sumber Referensi</h3>
                </div>
                <div className="grid gap-3">
                    {data.sources.map((s, i) => (
                        <motion.a
                            key={i}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            whileHover={{ scale: 1.01, x: 4 }}
                            className="group block rounded-xl border bg-white p-4 hover:border-blue-300 hover:shadow-md transition-all duration-200"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <span className={`px-2.5 py-1 rounded-md text-xs font-bold uppercase tracking-wider ${s.category === 'factcheck' ? 'bg-indigo-100 text-indigo-700' :
                                    s.category === 'government' ? 'bg-emerald-100 text-emerald-700' :
                                        'bg-slate-100 text-slate-600'
                                    }`}>
                                    {s.category}
                                </span>
                                <ExternalLink className="w-4 h-4 text-slate-300 group-hover:text-blue-500 transition-colors" />
                            </div>
                            <h4 className="font-semibold text-slate-900 group-hover:text-blue-600 transition-colors mb-1 line-clamp-1">
                                {s.title}
                            </h4>
                            <div className="text-xs text-slate-400 mb-2 font-mono">{s.domain} • Relevansi {s.relevanceScore}%</div>
                            <p className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                                {s.snippet}
                            </p>
                        </motion.a>
                    ))}
                    {data.sources.length === 0 && (
                        <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                            <p className="text-slate-500">Tidak ditemukan sumber kredibel yang relevan.</p>
                        </div>
                    )}
                </div>
            </motion.div>

            {/* Kartu Tips */}
            <motion.div variants={item} className="rounded-2xl border bg-slate-50 p-6">
                <h3 className="font-semibold text-slate-900 mb-4 flex items-center gap-2">
                    💡 Langkah Verifikasi
                </h3>
                <ol className="space-y-3">
                    {data.tips.map((t, i) => (
                        <li key={i} className="flex gap-3 text-sm text-slate-700">
                            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-white border font-bold text-xs shrink-0 shadow-sm">
                                {i + 1}
                            </span>
                            <span className="pt-0.5">{t}</span>
                        </li>
                    ))}
                </ol>
            </motion.div>
        </motion.div>
    );
}