"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ChevronDown, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, type ButtonProps } from "./button";

export interface MenuItem {
  label: string;
  onSelect?: () => void;
  href?: string;
  /** Drawn at 16px before the label. */
  icon?: LucideIcon;
  /** Destructive actions render in --error and sit last. */
  destructive?: boolean;
  disabled?: boolean;
}

/**
 * Dropdown menu opened by a button. Keyboard: ↑/↓ move, Enter picks, Escape
 * closes and returns focus to the trigger, Tab closes.
 *
 * Focus moves into the list rather than being tracked with
 * aria-activedescendant: a menu has no text input to keep focus in, so the
 * simpler model is also the more correct one here.
 *
 * The trigger is a Button showing the label. `children` replace what it shows,
 * such as the avatar of the account menu, and the label stays as its
 * accessible name. `header` sits above the items, outside the menu role, and
 * takes no focus.
 */
export function Menu({
  label,
  items,
  chevron = false,
  align = "start",
  className,
  variant,
  size,
  triggerClassName,
  header,
  children,
}: {
  label: string;
  items: MenuItem[];
  chevron?: boolean;
  align?: "start" | "end";
  className?: string;
  variant?: ButtonProps["variant"];
  size?: ButtonProps["size"];
  triggerClassName?: string;
  header?: ReactNode;
  children?: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const itemsRef = useRef<(HTMLElement | null)[]>([]);
  const id = useId();

  useEffect(() => {
    const onDoc = (e: MouseEvent) => {
      if (boxRef.current && !boxRef.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);

  useEffect(() => {
    if (open && active >= 0) itemsRef.current[active]?.focus();
  }, [open, active]);

  const close = (refocus = true) => {
    setOpen(false);
    setActive(-1);
    if (refocus) triggerRef.current?.focus();
  };

  const enabled = items.map((i, idx) => (i.disabled ? -1 : idx)).filter((i) => i >= 0);
  const step = (dir: 1 | -1) => {
    const pos = enabled.indexOf(active);
    const next = pos === -1 ? (dir === 1 ? 0 : enabled.length - 1) : (pos + dir + enabled.length) % enabled.length;
    setActive(enabled[next]);
  };

  function onKeyDown(e: React.KeyboardEvent) {
    if (e.key === "ArrowDown") { e.preventDefault(); if (!open) setOpen(true); step(1); }
    else if (e.key === "ArrowUp") { e.preventDefault(); if (!open) setOpen(true); step(-1); }
    else if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === "Tab") close(false);
  }

  return (
    <div ref={boxRef} className={cn("relative inline-block", className)} onKeyDown={onKeyDown}>
      <Button
        ref={triggerRef}
        variant={variant}
        size={size}
        className={triggerClassName}
        aria-label={children ? label : undefined}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => setOpen((o) => !o)}
      >
        {children ?? label}
        {chevron && (
          <ChevronDown className={cn("ml-1 h-4 w-4 transition-transform duration-quick", open && "rotate-180")} aria-hidden />
        )}
      </Button>

      {open && (
        <div
          className={cn(
            "absolute z-30 mt-2 min-w-[200px] overflow-hidden rounded-lg border border-border bg-card shadow-popover",
            align === "end" ? "right-0" : "left-0",
          )}
        >
          {header && <div className="border-b border-border px-4 py-2.5">{header}</div>}
          <div id={id} role="menu" aria-label={label} className="py-1">
            {items.map((item, i) => {
              const Icon = item.icon;
              const cls = cn(
                "flex w-full items-center gap-2.5 px-4 py-2.5 text-left text-body transition-colors duration-quick",
                "focus:bg-secondary focus:outline-none",
                item.disabled
                  ? "cursor-not-allowed text-muted-foreground/50"
                  : item.destructive
                    ? "text-error hover:bg-error/5"
                    : "text-foreground hover:bg-secondary",
              );
              const body = (
                <>
                  {Icon && <Icon className={cn("h-4 w-4 shrink-0", !item.destructive && "text-muted-foreground")} aria-hidden />}
                  {item.label}
                </>
              );
              const commit = () => { item.onSelect?.(); close(); };

              return item.href && !item.disabled ? (
                <a
                  key={item.label}
                  role="menuitem"
                  href={item.href}
                  ref={(el) => { itemsRef.current[i] = el; }}
                  className={cls}
                  onClick={() => close(false)}
                >
                  {body}
                </a>
              ) : (
                <button
                  key={item.label}
                  role="menuitem"
                  type="button"
                  disabled={item.disabled}
                  ref={(el) => { itemsRef.current[i] = el; }}
                  className={cls}
                  onClick={commit}
                >
                  {body}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
