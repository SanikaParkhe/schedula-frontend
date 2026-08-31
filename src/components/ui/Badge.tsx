"use client";
import React from "react";

interface BadgeProps {
    children: React.ReactNode;
    variant?: "brand" | "neutral" | "success" | "warning" | "error";
    className?: string;
}

const variants: Record<NonNullable<BadgeProps["variant"]>, string> = {
    brand: "bg-emerald-50 text-emerald-800 ring-emerald-200",
    neutral: "bg-stone-100 text-stone-600 ring-stone-200",
    success: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    warning: "bg-amber-50 text-amber-800 ring-amber-200",
    error: "bg-red-50 text-red-700 ring-red-200",
};

export function Badge({ children, variant = "neutral", className = "" }: BadgeProps) {
    return (
        <span
            className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${variants[variant]} ${className}`}
        >
            {children}
        </span>
    );
}
