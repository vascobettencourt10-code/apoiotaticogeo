"use client";

import React from "react";
import { GeoShieldSvg } from "./BrandSvgs";

interface GeoLogoProps {
  size?: "sm" | "md" | "lg";
  showLockup?: boolean;
  className?: string;
}

const SIZE_MAP = {
  sm: "h-9 w-8",
  md: "h-11 w-10",
  lg: "h-16 w-14",
};

export function GeoLogo({
  size = "sm",
  showLockup = true,
  className = "",
}: GeoLogoProps) {
  return (
    <div className={`inline-flex items-center gap-2.5 ${className}`}>
      <GeoShieldSvg className={`shrink-0 ${SIZE_MAP[size]}`} />
      {showLockup && (
        <div className="flex flex-col leading-none text-left">
          <div className="flex items-baseline gap-1.5">
            <span className="font-crest text-sm font-bold tracking-[0.12em] text-white sm:text-[15px]">
              GEO
            </span>
            <span className="text-[11px] font-semibold tracking-[0.04em] text-[#f7c61e]">
              Apoio Tático
            </span>
          </div>
          <span className="mt-1 text-[10px] text-[#8e8e98]">
            Segurança de Eventos · ES
          </span>
        </div>
      )}
    </div>
  );
}
