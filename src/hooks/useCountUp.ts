import { useEffect, useState } from "react";

// Angka berjalan dari 0 ke target; langsung jadi bila pengguna mengurangi animasi
export function useCountUp(target: number, durationMs = 900) {
    const [value, setValue] = useState(0);

    useEffect(() => {
        const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : durationMs;
        const start = performance.now();
        let frame = requestAnimationFrame(function tick(now) {
            const t = duration ? Math.min(1, Math.max(0, (now - start) / duration)) : 1;
            setValue(Math.round(target * (1 - (1 - t) ** 3)));
            if (t < 1) frame = requestAnimationFrame(tick);
        });
        return () => cancelAnimationFrame(frame);
    }, [target, durationMs]);

    return value;
}
