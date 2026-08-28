"use client";
import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
    const pathname = usePathname();

    return (
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-8">
                <Link href="/doctors" className="flex items-center gap-3">
                    <div className="grid h-9 w-9 place-items-center rounded-xl bg-[var(--brand)] font-serif text-lg text-white">
                        S
                    </div>
                    <div>
                        <p className="text-base font-semibold tracking-tight leading-none">Schedula</p>
                        <p className="text-xs text-[var(--muted)] leading-none mt-0.5">Patient portal</p>
                    </div>
                </Link>

                <nav className="flex items-center gap-1" aria-label="Main navigation">
                    <Link
                        href="/doctors"
                        className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${pathname.startsWith("/doctors")
                                ? "bg-emerald-50 text-[var(--brand)]"
                                : "text-[var(--muted)] hover:text-[var(--ink)]"
                            }`}
                    >
                        Find Doctors
                    </Link>
                </nav>
            </div>
        </header>
    );
}
