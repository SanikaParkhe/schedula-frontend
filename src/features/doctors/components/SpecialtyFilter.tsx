"use client";
import React from "react";
import type { Specialty } from "@/types/doctor";

const SPECIALTIES: Specialty[] = [
    "General Medicine",
    "Dermatology",
    "Cardiology",
    "Pediatrics",
    "Orthopedics",
];

interface SpecialtyFilterProps {
    selected: Specialty | "All";
    onChange: (value: Specialty | "All") => void;
}

export function SpecialtyFilter({ selected, onChange }: SpecialtyFilterProps) {
    const options: (Specialty | "All")[] = ["All", ...SPECIALTIES];

    return (
        <div
            role="group"
            aria-label="Filter by specialty"
            className="flex flex-wrap gap-2"
        >
            {options.map((option) => (
                <button
                    key={option}
                    type="button"
                    onClick={() => onChange(option)}
                    aria-pressed={selected === option}
                    className={`rounded-full px-4 py-1.5 text-sm font-medium transition-colors ${selected === option
                            ? "bg-[var(--brand)] text-white"
                            : "border border-[var(--line)] bg-white text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
                        }`}
                >
                    {option}
                </button>
            ))}
        </div>
    );
}
