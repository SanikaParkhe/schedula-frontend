"use client";
import React from "react";

interface SpinnerProps {
    label?: string;
    size?: "sm" | "md" | "lg";
}

const sizes = { sm: "h-4 w-4", md: "h-6 w-6", lg: "h-10 w-10" };

export function Spinner({ label = "Loading…", size = "md" }: SpinnerProps) {
    return (
        <span
            role="status"
            aria-label={label}
            className={`inline-block animate-spin rounded-full border-2 border-[var(--line)] border-t-[var(--brand)] ${sizes[size]}`}
        />
    );
}
