import React from "react";

interface StatCardProps {
  title: string;
  value: string | number;
  description: string;
  gradientFrom?: string;
  gradientTo?: string;
}

export function StatCard({ title, value, description }: StatCardProps) {
  return (
    <div className="relative p-6 rounded-2xl bg-white/10 backdrop-blur-xl border border-white/10 shadow-xl hover:shadow-[0_0_32px_0_rgba(177,145,250,0.18)] transition-all duration-200 cursor-pointer overflow-hidden group">
      {/* Animated gradient border accent */}
      <div className="absolute -inset-0.5 rounded-2xl pointer-events-none border-2 border-transparent bg-gradient-to-br from-[#b191fa]/30 via-transparent to-[#5f6cff]/30 opacity-60 blur-sm group-hover:opacity-90 transition-opacity duration-300" />
      <div className="relative z-10">
        <h3 className="text-lg font-bold text-white/80 mb-1 tracking-wide">{title}</h3>
        <p className="text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-[#b191fa] to-[#5f6cff] mb-1 drop-shadow-lg">
          {value}
        </p>
        <p className="text-sm text-white/70">{description}</p>
      </div>
    </div>
  );
}
