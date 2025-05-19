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
    <div className="relative p-6 rounded-2xl bg-white border-l-4 border-blue-600 shadow-md hover:shadow-lg transition-all duration-400 cursor-pointer overflow-hidden group">
      {/* Remove animated gradient border or replace with subtle border if you want */}
      {/* You can keep or remove the div below */}
      {/* <div className="absolute -inset-0.5 rounded-2xl pointer-events-none border-2 border-transparent bg-gradient-to-br from-[#b191fa]/30 via-transparent to-[#5f6cff]/30 opacity-60 blur-sm group-hover:opacity-90 transition-opacity duration-300" /> */}

      <div className="relative z-10">
        <h3 className="text-lg font-bold text-gray-900 mb-1 tracking-wide">
          {title}
        </h3>
        <p className="text-4xl font-extrabold text-gray-900 mb-1 drop-shadow-none">
          {value}
        </p>
        <p className="text-sm text-gray-600">{description}</p>
      </div>
    </div>
  );
}
