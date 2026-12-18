import { Loader2 } from "lucide-react";

export default function LoadingSteps({ steps, current }: { steps: string[]; current: number }) {
    return (
        <div role="status" className="rounded-3xl bg-white p-6">
            <p className="sr-only">{steps[current]}</p>
            <ol aria-hidden className="space-y-3">
                {steps.map((step, i) => (
                    <li
                        key={step}
                        className={`flex items-center gap-3 ${i === current ? "font-bold" : "text-redup"}`}
                    >
                        <span className="grid size-6 place-items-center">
                            {i === current ? (
                                <Loader2 className="size-5 animate-spin text-kobalt" />
                            ) : (
                                <span className={`size-2 rounded-full ${i < current ? "bg-kobalt" : "bg-garis"}`} />
                            )}
                        </span>
                        {step}
                    </li>
                ))}
            </ol>
        </div>
    );
}
