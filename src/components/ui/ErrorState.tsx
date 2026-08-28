"use client";
import React from "react";

interface ErrorStateProps {
    heading?: string;
    message?: string;
    onRetry?: () => void;
}

export function ErrorState({
    heading = "Something went wrong",
    message = "We couldn't load this information. Please try again.",
    onRetry,
}: ErrorStateProps) {
    return (
        <div className="flex flex-col items-center justify-center py-16 text-center" role="alert">
            <div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-red-50 text-red-500">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
                    <circle cx="11" cy="11" r="10" stroke="currentColor" strokeWidth="1.8" />
                    <path d="M11 7v4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    <circle cx="11" cy="15.5" r="0.9" fill="currentColor" />
                </svg>
            </div>
            <p className="font-semibold text-[var(--ink)]">{heading}</p>
            <p className="mt-1 max-w-xs text-sm text-[var(--muted)]">{message}</p>
            {onRetry && (
                <button
                    type="button"
                    onClick={onRetry}
                    className="mt-4 text-sm font-semibold text-[var(--brand)] underline underline-offset-2"
                >
                    Try again
                </button>
            )}
        </div>
    );
}
