
"use client";

import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Check, ChevronDown } from "lucide-react";

type Option = {
  label: string;
  value: string;
};

type CustomDropdownProps = {
  value: string;
  options: Option[];
  onChange: (value: string) => void;
  icon?: React.ReactNode;
  width?: string;
};

export default function CustomDropdown({
  value,
  options,
  onChange,
  icon,
  width = "w-full",
}: CustomDropdownProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [position, setPosition] = useState({
    top: 0,
    left: 0,
    width: 0,
    openAbove: false,
  });

  const ref = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const selected = options.find((option) => option.value === value);

  useEffect(() => {
    setMounted(true);
  }, []);

  const updatePosition = () => {
    if (!ref.current) return;

    const rect = ref.current.getBoundingClientRect();
    const menuHeight = Math.min(options.length * 44 + 12, 280);
    const spaceBelow = window.innerHeight - rect.bottom;
    const openAbove = spaceBelow < menuHeight + 12 && rect.top > menuHeight;

    setPosition({
      top: openAbove ? rect.top - 8 : rect.bottom + 8,
      left: rect.left,
      width: rect.width,
      openAbove,
    });
  };

  useEffect(() => {
    if (!open) return;

    updatePosition();

    const handleOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        !ref.current?.contains(target) &&
        !menuRef.current?.contains(target)
      ) {
        setOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    const handleLayoutChange = () => updatePosition();

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);
    window.addEventListener("resize", handleLayoutChange);
    window.addEventListener("scroll", handleLayoutChange, true);

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
      window.removeEventListener("resize", handleLayoutChange);
      window.removeEventListener("scroll", handleLayoutChange, true);
    };
  }, [open, options.length]);

  return (
    <div ref={ref} className={`relative ${width}`}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        className={`flex h-11 w-full items-center justify-between gap-3 rounded-xl border bg-white px-3.5 text-sm font-medium text-[#142B4A] shadow-sm transition-all duration-200 ${
          open
            ? "border-[#2563EB] ring-4 ring-blue-100"
            : "border-slate-200 hover:border-blue-300 hover:bg-blue-50/30"
        }`}
      >
   <span className="flex min-w-0 items-center gap-3">
  {icon && (
    <span className="flex h-5 w-5 shrink-0 items-center justify-center text-slate-400">
      {icon}
    </span>
  )}

  <span className="truncate">{selected?.label}</span>
</span>

<ChevronDown
  size={16}
  className={`shrink-0 text-slate-400 transition-transform duration-200 ${
    open ? "rotate-180 text-[#2563EB]" : ""
  }`}
/>
      </button>

      {mounted &&
        open &&
        createPortal(
          <div
            ref={menuRef}
            style={{
              position: "fixed",
              left: position.left,
              width: Math.max(position.width, 205),
              zIndex: 99999,
              ...(position.openAbove
                ? { bottom: window.innerHeight - position.top }
                : { top: position.top }),
            }}
            className={`max-h-[280px] overflow-y-auto rounded-2xl border border-slate-200/80 bg-white p-1.5 shadow-[0_12px_35px_rgba(20,43,74,0.16)] ring-1 ring-slate-900/[0.03] ${
              position.openAbove ? "-translate-y-2" : ""
            }`}
          >
            {options.map((option) => {
              const active = option.value === value;

              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    onChange(option.value);
                    setOpen(false);
                  }}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-[13px] transition-all duration-150 ${
                    active
                      ? "bg-blue-50 font-semibold text-[#2563EB]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#142B4A]"
                  }`}
                >
                  <span>{option.label}</span>
                  {active && (
                    <Check size={15} className="shrink-0 text-[#2563EB]" />
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
