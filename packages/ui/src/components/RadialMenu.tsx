"use client";

import { AnimatePresence, motion } from "framer-motion";
import clsx from "clsx";

interface RadialAction {
  label: string;
  onSelect: () => void;
  tone?: "default" | "accent" | "danger";
}

interface RadialMenuProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  actions: RadialAction[];
}

const toneClasses: Record<string, string> = {
  default: "border-white/15 text-white/80",
  accent: "border-[color:var(--vanta-accent)]/40 text-[color:var(--vanta-accent-strong)]",
  danger: "border-[color:var(--vanta-danger)]/40 text-[color:var(--vanta-danger)]"
};

export function RadialMenu({ open, onClose, title, actions }: RadialMenuProps): JSX.Element {
  return (
    <AnimatePresence>
      {open ? (
        <motion.div
          className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        >
          <motion.div
            className="relative h-72 w-72"
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.85, opacity: 0 }}
            transition={{ type: "spring", stiffness: 200, damping: 20 }}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="absolute inset-0 rounded-full border border-white/10 bg-white/5 backdrop-blur" />
            <div className="absolute inset-10 rounded-full border border-white/10" />
            <div className="absolute inset-0 flex items-center justify-center text-center">
              <div>
                <div className="text-[10px] font-mono uppercase tracking-widest text-white/60">
                  {title}
                </div>
                <div className="text-xl font-semibold">Actions</div>
              </div>
            </div>
            {actions.map((action, index) => {
              const angle = (Math.PI * 2 * index) / actions.length - Math.PI / 2;
              const radius = 110;
              const x = Math.cos(angle) * radius + 144;
              const y = Math.sin(angle) * radius + 144;

              return (
                <motion.button
                  key={action.label}
                  type="button"
                  className={clsx(
                    "absolute h-16 w-16 -translate-x-1/2 -translate-y-1/2 rounded-full border text-[10px] font-mono uppercase tracking-widest",
                    "bg-[color:var(--vanta-panel-strong)] shadow-[0_10px_30px_rgba(0,0,0,0.35)]",
                    toneClasses[action.tone ?? "default"]
                  )}
                  style={{ left: x, top: y }}
                  whileHover={{ scale: 1.06 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={action.onSelect}
                >
                  {action.label}
                </motion.button>
              );
            })}
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
