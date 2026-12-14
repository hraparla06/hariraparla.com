"use client";
import { useEffect, useRef } from "react";
import { startHint } from "@/lib/hint";

export default function Hint() {
  const ref = useRef(null);
  useEffect(() => startHint(ref.current), []);
  return (
    <div
      ref={ref}
      data-hint
      role="status"
      style={{ opacity: 0, transform: "translate(-50%, 8px)" }}
      className="fixed bottom-6 left-1/2 z-20 flex w-max max-w-[calc(100vw-2rem)] whitespace-nowrap items-center gap-3 rounded-[4px] border border-rule bg-stone py-2 pl-4 pr-2 text-sm text-ink transition-[opacity,transform] duration-200 ease-out motion-reduce:transition-none"
    >
      <span>
        <span className="hidden sm:inline">Hover over my name. Click, or click and hold.</span>
        <span className="sm:hidden">Touch and hold my name.</span>
      </span>
      <button
        type="button"
        aria-label="Dismiss"
        className="grid h-8 w-8 place-items-center rounded-[4px] text-lg leading-none text-graphite transition-colors duration-150 hover:bg-mist hover:text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
      >
        ×
      </button>
    </div>
  );
}
