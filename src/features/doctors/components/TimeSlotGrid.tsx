"use client";
import React from "react";
import type { TimeSlot } from "@/types/availability";

interface TimeSlotGridProps {
    slots: TimeSlot[];
    selectedSlotId: string | null;
    onSelect: (slot: TimeSlot) => void;
}

export function TimeSlotGrid({ slots, selectedSlotId, onSelect }: TimeSlotGridProps) {
    if (slots.length === 0) {
        return (
            <div className="rounded-lg border border-[var(--line)] bg-stone-50 px-5 py-8 text-center">
                <p className="font-medium text-[var(--ink)]">No appointments available on this date.</p>
                <p className="mt-1 text-sm text-[var(--muted)]">Please select another date.</p>
            </div>
        );
    }

    return (
        <div
            className="grid grid-cols-3 gap-2 sm:grid-cols-4"
            role="group"
            aria-label="Available time slots"
        >
            {slots.map((slot) => {
                const isSelected = selectedSlotId === slot.id;
                return (
                    <button
                        key={slot.id}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => slot.available && onSelect(slot)}
                        aria-pressed={isSelected}
                        aria-disabled={!slot.available}
                        className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition-colors ${isSelected
                                ? "border-[var(--brand)] bg-[var(--brand)] text-white"
                                : slot.available
                                    ? "border-[var(--line)] bg-white text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
                                    : "cursor-not-allowed border-[var(--line)] bg-stone-50 text-[var(--muted)] line-through opacity-50"
                            }`}
                    >
                        {slot.time}
                    </button>
                );
            })}
        </div>
    );
}
