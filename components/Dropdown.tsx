"use client";
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export type DropdownOption = { value: string; label: string; dot?: string };

/**
 * Pilihan tarik-turun bergaya situs (pengganti <select> bawaan browser).
 * Bisa dipakai dengan papan ketik: Enter/Spasi/↓ membuka, ↑↓ memilih,
 * Home/End ke ujung, Enter memilih, Esc menutup.
 */
export default function Dropdown({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: DropdownOption[];
  onChange: (v: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLUListElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();
  const current = options.find((o) => o.value === value) ?? options[0];

  // Tutup bila klik/ketuk di luar
  useEffect(() => {
    if (!open) return;
    const close = (e: PointerEvent) => {
      if (!root.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  // Pastikan opsi yang disorot terlihat saat menggulir dengan panah
  useEffect(() => {
    if (open) list.current?.children[active]?.scrollIntoView({ block: "nearest" });
  }, [open, active]);

  const show = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };
  const pick = (i: number) => {
    onChange(options[i].value);
    setOpen(false);
    button.current?.focus();
  };

  const onKey = (e: React.KeyboardEvent) => {
    if (!open) {
      if (["Enter", " ", "ArrowDown", "ArrowUp"].includes(e.key)) { e.preventDefault(); show(); }
      return;
    }
    const last = options.length - 1;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => Math.min(last, a + 1)); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => Math.max(0, a - 1)); }
    else if (e.key === "Home") { e.preventDefault(); setActive(0); }
    else if (e.key === "End") { e.preventDefault(); setActive(last); }
    else if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(active); }
    else if (e.key === "Escape" || e.key === "Tab") setOpen(false);
  };

  const isAll = current.value === options[0].value;
  const hasDots = options.some((o) => o.dot);

  return (
    <div ref={root} className="relative">
      <button
        ref={button}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-list`}
        aria-label={`${label}: ${current.label}`}
        aria-activedescendant={open ? `${id}-${active}` : undefined}
        onClick={() => (open ? setOpen(false) : show())}
        onKeyDown={onKey}
        className={`flex w-full items-center gap-2.5 rounded-full bg-paper py-2.5 text-[0.95rem] pl-4 pr-3 text-left ring-1 outline-none transition focus-visible:ring-2 focus-visible:ring-meadow ${
          open ? "ring-meadow/40" : "ring-meadow/15 hover:ring-meadow/30"
        }`}
      >
        {current.dot && <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${current.dot}`} aria-hidden />}
        <span className={`flex-1 truncate ${isAll ? "text-ink-soft" : "font-medium text-ink"}`}>{current.label}</span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-meadow transition-transform duration-200 ${open ? "rotate-180" : ""}`} aria-hidden />
      </button>

      <ul
        ref={list}
        id={`${id}-list`}
        role="listbox"
        aria-label={label}
        tabIndex={-1}
        className={`raised absolute left-0 right-0 top-full z-30 mt-2 max-h-80 origin-top overflow-y-auto overscroll-contain rounded-2xl bg-paper p-1.5 ring-1 ring-meadow/10 transition duration-150 ${
          open ? "visible scale-100 opacity-100" : "invisible scale-95 opacity-0"
        }`}
      >
        {options.map((o, i) => {
          const selected = o.value === value;
          return (
            <li
              key={o.value}
              id={`${id}-${i}`}
              role="option"
              aria-selected={selected}
              onPointerEnter={() => setActive(i)}
              onClick={() => pick(i)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2.5 transition-colors ${
                i === active ? "bg-meadow-soft/70" : ""
              } ${selected ? "font-semibold text-meadow-dark" : "text-ink"}`}
            >
              {o.dot ? <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${o.dot}`} aria-hidden /> : hasDots && <span className="w-2.5 shrink-0" aria-hidden />}
              <span className="flex-1">{o.label}</span>
              {selected && <Check className="h-4 w-4 shrink-0 text-meadow" aria-hidden />}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
