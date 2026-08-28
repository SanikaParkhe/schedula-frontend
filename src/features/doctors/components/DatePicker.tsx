"use client";
import React from "react";

interface DatePickerProps {
    selected: string; // YYYY-MM-DD
    onSelect: (date: string) => void;
    disabledDates?: string[]; // YYYY-MM-DD strings with no availability
}

function getDates(): { date: string; label: string; dayShort: string }[] {
    const today = new Date("2026-08-28");
    return Array.from({ length: 7 }, (_, i) => {
        const d = new Date(today);
        d.setDate(today.getDate() + i);
        const iso = d.toISOString().split("T")[0];
        return {
            date: iso,
            label: d.toLocaleDateString("en-IN", { month: "short", day: "numeric" }),
            dayShort: i === 0 ? "Today" : d.toLocaleDateString("en-IN", { weekday: "short" }),
        };
    });
}

export function DatePicker({ selected, onSelect, disabledDates = [] }: DatePickerProps) {
    const dates = getDates();

    return (
        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Select appointment date">
            {dates.map(({ date, label, dayShort }) => {
                const isDisabled = disabledDates.includes(date);
                const isSelected = selected === date;

                return (
                    <button
                        key={date}
                        type="button"
                        onClick={() => !isDisabled && onSelect(date)}
                        disabled={isDisabled}
                        aria-pressed={isSelected}
                        aria-label={`${dayShort} ${label}${isDisabled ? " — no availability" : ""}`}
                        className={`flex min-w-[4.5rem] shrink-0 flex-col items-center gap-1 rounded-xl border px-3 py-3 text-center transition-colors ${isSelected
                                ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                                : isDisabled
                                    ? "cursor-not-allowed border-[var(--line)] bg-stone-50 text-[var(--muted)] opacity-50"
                                    : "border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
                            }`}
                    >
                        <span className="text-xs font-medium">{dayShort}</span>
                        <span className="text-base font-semibold leading-none">{label.split(" ")[1]}</span>
                        <span className="text-xs">{label.split(" ")[0]}</span>
                    </button>
                );
            })}
        </div>
    );
}
