"use client";

// Tambahkan 'export' di sini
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

export default function ResultPanel({ data }: Props) {
    return (
        <div className="mt-6 space-y-4">
            {/* Kartu Klaim */}
            <div className="rounded-xl border p-4 bg-white shadow-sm">
                <div className="text-sm text-slate-500 mb-1">Klaim yang terdeteksi</div>
                <div className="font-medium text-lg text-slate-900">{data.claim}</div>
            </div>

            {/* Kartu Risiko */}
            <div className={`rounded-xl border p-4 shadow-sm ${data.risk.level === 'tinggi' ? 'bg-red-50 border-red-100' :
                    data.risk.level === 'sedang' ? 'bg-yellow-50 border-yellow-100' :
                        'bg-green-50 border-green-100'
                }`}>
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <div className="text-sm text-slate-500">Indikator risiko</div>
                        <div className={`text-xl font-bold capitalize ${data.risk.level === 'tinggi' ? 'text-red-700' :
                                data.risk.level === 'sedang' ? 'text-yellow-700' :
                                    'text-green-700'
                            }`}>
                            {data.risk.level} <span className="text-sm font-normal opacity-75">({data.risk.score}/100)</span>
                        </div>
                    </div>
                </div>
                <ul className="list-disc pl-5 text-sm space-y-1 text-slate-700">
                    {data.risk.reasons.map((r, i) => (
                        <li key={i}>{r}</li>
                    ))}
                </ul>
            </div>

            {/* Kartu Sumber */}
            <div className="rounded-xl border p-4 bg-white shadow-sm">
                <div className="text-sm text-slate-500 mb-3">Sumber terkait</div>
                <div className="space-y-3">
                    {data.sources.map((s, i) => (
                        <a
                            key={i}
                            href={s.url}
                            target="_blank"
                            rel="noreferrer"
                            className="block rounded-lg border p-3 hover:bg-slate-50 transition-colors group"
                        >
                            <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
                                <span className={`rounded px-2 py-0.5 capitalize font-medium ${s.category === 'factcheck' ? 'bg-blue-100 text-blue-700' :
                                        s.category === 'government' ? 'bg-emerald-100 text-emerald-700' :
                                            'bg-slate-100'
                                    }`}>
                                    {s.category}
                                </span>
                                <span className="font-semibold text-slate-700">{s.domain}</span>
                                <span className="text-slate-300">•</span>
                                <span>Relevansi {s.relevanceScore}%</span>
                            </div>
                            <div className="font-medium text-blue-600 group-hover:underline mb-1">
                                {s.title}
                            </div>
                            <div className="text-sm text-slate-600 line-clamp-2 leading-relaxed">
                                {s.snippet}
                            </div>
                        </a>
                    ))}
                    {data.sources.length === 0 && (
                        <div className="text-center py-8 text-slate-400 text-sm">
                            Tidak ditemukan sumber kredibel yang relevan.
                        </div>
                    )}
                </div>
            </div>

            {/* Kartu Tips */}
            <div className="rounded-xl border p-4 bg-slate-50 shadow-sm">
                <div className="text-sm text-slate-500 mb-2">Langkah verifikasi cepat</div>
                <ol className="list-decimal pl-5 text-sm space-y-1 text-slate-700">
                    {data.tips.map((t, i) => (
                        <li key={i}>{t}</li>
                    ))}
                </ol>
                <div className="mt-4 pt-3 border-t border-slate-200 text-xs text-slate-500 text-center">
                    Catatan: Sistem ini adalah alat bantu pencarian konteks, bukan penentu kebenaran mutlak.
                </div>
            </div>
        </div>
    );
}