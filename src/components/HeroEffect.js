"use client";
import { useEffect, useRef } from "react";
import { startHeroEffect } from "@/lib/heroEffects";
import { intro, nameBlue } from "@/data";

// Canvas behind the top section that redraws the name as interactive particles.
export default function HeroEffect() {
  const ref = useRef(null);
  useEffect(() => startHeroEffect(ref.current.parentElement, ref.current, { intro, blue: nameBlue }), []);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />;
}
