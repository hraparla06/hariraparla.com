"use client";
import { useEffect, useRef } from "react";
import { startProjectIcon } from "@/lib/projectIcons";

// Dotted, always-running icon beside a project.
export default function ProjectIcon({ kind }) {
  const ref = useRef(null);
  useEffect(() => startProjectIcon(kind, ref.current), [kind]);
  return <canvas ref={ref} data-icon={kind} aria-hidden="true" className="h-12 w-12 shrink-0 sm:h-[72px] sm:w-[72px]" />;
}
