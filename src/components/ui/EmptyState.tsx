"use client";
import React from "react";

interface EmptyStateProps {
    heading?: string;
    message?: string;
    action?: { label: string; onClick: () => void };
}

export function EmptyState({ heading = "Nothing here yet", message, action }: EmptyStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-stone-100 text-[var(--muted)]">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                    <circle cx="11" cy="11" r="10" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M8 11h6M11 8v6" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                </svg>
            </div>
            <p className="font-semibold text-[var(--ink)]">{heading}</p>
            {message && <p className="mt-1 max-w-xs text-sm text-[var(--muted)]">{message}</p>}
            {action && (
                <button
                    type="button"
                    onClick={action.onClick}
                    className="mt-4 text-sm font-semibold text-[var(--brand)] underline underline-offset-2"
                >
                    {action.label}
                </button>
            )}
        </div>
    );
}
