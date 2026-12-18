"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";
import CheckForm from "@/components/CheckForm";
import Examples from "@/components/Examples";
import Header from "@/components/Header";
import HistoryList from "@/components/HistoryList";
import HowItWorks from "@/components/HowItWorks";
import LoadingSteps from "@/components/LoadingSteps";
import ResultPanel from "@/components/ResultPanel";
import { useCheckFact } from "@/hooks/useCheckFact";
import { MAX_CHARS, MIN_CHARS } from "@/lib/limits";

export default function Home() {
    const [inputText, setInputText] = useState("");
    const textareaRef = useRef<HTMLTextAreaElement>(null);
    const resultRef = useRef<HTMLDivElement>(null);
    const { loading, loadingStep, loadingSteps, result, error, history, checkFact, clearHistory, reset } = useCheckFact();

    // Bawa pengguna ke hasil begitu siap
    useEffect(() => {
        if (result) {
            resultRef.current?.focus({ preventScroll: true });
            resultRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    }, [result]);

    const submit = () => {
        const length = inputText.trim().length;
        if (!loading && length >= MIN_CHARS && inputText.length <= MAX_CHARS) checkFact(inputText);
    };

    const fill = (text: string) => {
        setInputText(text);
        textareaRef.current?.scrollIntoView({ block: "center" });
    };

    const startOver = () => {
        reset();
        setInputText("");
        window.scrollTo({ top: 0, behavior: "smooth" });
        textareaRef.current?.focus({ preventScroll: true });
    };

    return (
        <main className="min-h-screen pb-10">
            <div className="bg-kobalt px-4 pb-10 pt-6 sm:px-6 lg:py-14">
                <div className="mx-auto grid max-w-2xl gap-8 lg:max-w-5xl lg:grid-cols-2 lg:items-center lg:gap-12">
                    <div className="di-atas-biru text-white">
                        <Header />
                    </div>
                    <CheckForm
                        value={inputText}
                        onChange={setInputText}
                        onSubmit={submit}
                        loading={loading}
                        textareaRef={textareaRef}
                    />
                </div>
            </div>

            <div className={`mx-auto mt-10 space-y-12 px-4 sm:px-6 ${result || loading ? "max-w-2xl" : "max-w-2xl lg:max-w-5xl"}`}>
                {error && (
                    <div role="alert" className="flex gap-3 rounded-2xl border border-red-200 bg-red-50 p-4 text-bahaya">
                        <AlertCircle aria-hidden className="size-5 shrink-0" />
                        <div>
                            <p>{error}</p>
                            <button type="button" onClick={submit} disabled={loading} className="mt-2 font-bold underline disabled:opacity-50">
                                Coba lagi
                            </button>
                        </div>
                    </div>
                )}

                {loading && <LoadingSteps steps={loadingSteps} current={loadingStep} />}

                {result && (
                    <div ref={resultRef} tabIndex={-1} className="scroll-mt-4 outline-none">
                        <ResultPanel data={result} onReset={startOver} />
                    </div>
                )}

                {!result && !loading && (
                    <>
                        <Examples onSelect={fill} />
                        <HistoryList items={history} onSelect={fill} onClear={clearHistory} />
                        <HowItWorks />
                    </>
                )}

                <footer className="border-t border-garis pt-5 text-sm leading-relaxed text-redup">
                    <p>
                        Hasil dibuat otomatis dan bisa keliru. Teks yang kamu cek dikirim ke layanan pencarian dan AI,
                        jadi jangan sertakan data pribadi.
                    </p>
                    <p className="mt-2">© {new Date().getFullYear()} CekDulu</p>
                </footer>
            </div>
        </main>
    );
}
