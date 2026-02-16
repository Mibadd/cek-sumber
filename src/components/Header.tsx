import { ShieldAlert } from "lucide-react";
import { motion } from "framer-motion";

export default function Header() {
    return (
        <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-center space-y-3"
        >
            <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border mb-2">
                <ShieldAlert className="w-8 h-8 text-blue-600" />
            </div>
            <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-700 to-indigo-600">
                CekDulu <span className="text-slate-400 font-light">&</span> Validasi
            </h1>
            <p className="text-slate-500 text-lg max-w-xl mx-auto leading-relaxed">
                Verifikasi informasi viral dengan cepat. Tempel teks atau link untuk analisa risiko berbasis data.
            </p>
        </motion.div>
    );
}