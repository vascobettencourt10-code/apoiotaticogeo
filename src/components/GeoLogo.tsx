"use client";

import React from "react";

interface GeoLogoProps {
  size?: "sm" | "md" | "lg" | "xl";
  showLockup?: boolean;
  showSubline?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-16 w-16",
  xl: "h-24 w-24",
};

export function GeoLogo({
  size = "md",
  showLockup = true,
  showSubline = true,
  className = "",
}: GeoLogoProps) {
  return (
    <div className={`inline-flex items-center gap-3 ${className}`}>
      <div className="relative shrink-0">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -inset-1.5 rounded-full bg-[#f7c61e]/20 blur-md"
        />
        <img
          src="/images/geo-shield.png"
          alt="Brasão Apoio Tático GEO"
          className={`relative object-contain drop-shadow-[0_6px_18px_rgba(247,198,30,0.35)] ${SIZE_MAP[size]}`}
        />
      </div>

      {showLockup && (
        <div className="flex flex-col leading-none text-left">
          <div className="flex items-baseline gap-1.5">
            <span className="font-crest text-base font-bold tracking-[0.14em] text-white sm:text-lg">
              GEO
            </span>
            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#f7c61e]">
              Apoio Tático
            </span>
          </div>
          {showSubline && (
            <span className="mt-1 text-[10px] font-medium uppercase tracking-[0.16em] text-[#9898a6]">
              Segurança Exclusiva de Eventos
            </span>
          )}
        </div>
      )}
    </div>
  );
}
