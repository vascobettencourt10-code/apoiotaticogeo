"use client";

import React from "react";

interface GeoLogoProps {
  size?: "sm" | "md" | "lg";
  showLockup?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "h-8 w-8",
  md: "h-10 w-10",
  lg: "h-14 w-14",
};

export function GeoLogo({
  size = "sm",
  showLockup = true,
  className = "",
}: GeoLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <img
        src="/images/geo-shield.png"
        alt="Brasão Apoio Tático GEO"
        className={`shrink-0 object-contain ${SIZE_MAP[size]}`}
      />
      {showLockup && (
        <div className="flex flex-col leading-none text-left">
          <span className="text-[13px] font-semibold tracking-[-0.01em] text-[#f5f5f7]">
            Apoio Tático GEO
          </span>
          <span className="mt-0.5 text-[10px] tracking-[0.06em] text-[#71717a]">
            Segurança de Eventos · ES
          </span>
        </div>
      )}
    </div>
  );
}
