"use client";

import type { ReactNode } from "react";
import { motion, AnimatePresence } from "framer-motion";

// Shared detail panel: shows the currently focused stage, animating on change.
// Used as the side console (lifecycle) and the bottom detail strip (sync flow).
export function InspectPanel({
  header,
  stageKey,
  title,
  detail,
  footer,
}: {
  header?: ReactNode;
  stageKey: string;
  title: string;
  detail: string;
  footer?: ReactNode;
}) {
  return (
    <div className="rounded-lg border border-border bg-background/40 p-4">
      {header && (
        <p className="font-mono-tag text-[10px] uppercase tracking-wide text-muted mb-2">{header}</p>
      )}
      <AnimatePresence mode="wait">
        <motion.div
          key={stageKey}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
        >
          <p className="font-display font-semibold">{title}</p>
          <p className="mt-1.5 text-sm text-muted leading-relaxed">{detail}</p>
        </motion.div>
      </AnimatePresence>
      {footer}
    </div>
  );
}
