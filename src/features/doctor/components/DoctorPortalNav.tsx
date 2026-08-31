"use client";
import React from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import type { DoctorUser } from "@/types/doctor-auth";

interface DoctorPortalNavProps {
    doctor?: DoctorUser | null;
}

const navLinks = [
    { href: "/doctor/dashboard", label: "Dashboard" },
    { href: "/doctor/profile", label: "My Profile" },
    { href: "/doctor/appointments", label: "Appointments" },
];

export function DoctorPortalNav({ doctor }: DoctorPortalNavProps) {
    const pathname = usePathname();
    const router = useRouter();

    function handleLogout() {
        sessionStorage.removeItem("doctor_token");
        sessionStorage.removeItem("doctor_user");
        router.push("/doctor/login");
    }

    const initials = doctor?.avatarInitials ?? doctor?.name?.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase() ?? "DR";

    return (
        <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-white/95 backdrop-blur-sm">
            <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
                {/* Logo */}
                <Link href="/doctor/dashboard" className="flex items-center gap-2.5 shrink-0">
                    <div className="grid h-8 w-8 place-items-center rounded-xl bg-[var(--brand)] font-serif text-base text-white shadow-sm">
                        S
                    </div>
                    <span className="hidden font-semibold text-[var(--ink)] sm:block">
                        Schedula <span className="text-[var(--brand)] text-xs font-normal">Doctor</span>
                    </span>
                </Link>

                {/* Nav links */}
                <nav className="flex items-center gap-1" aria-label="Doctor portal navigation">
                    {navLinks.map((link) => {
                        const active = pathname === link.href;
                        return (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${active
                                        ? "bg-[var(--brand)] text-white"
                                        : "text-[var(--muted)] hover:bg-[var(--canvas)] hover:text-[var(--ink)]"
                                    }`}
                            >
                                {link.label}
                            </Link>
                        );
                    })}
                </nav>

                {/* User + logout */}
                <div className="flex items-center gap-3 shrink-0">
                    {doctor && (
                        <span className="hidden text-sm text-[var(--muted)] sm:block">
                            {doctor.name}
                        </span>
                    )}
                    <div
                        aria-hidden="true"
                        className="grid h-8 w-8 place-items-center rounded-full bg-[var(--brand)] text-xs font-semibold text-white"
                    >
                        {initials}
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
                        className="rounded-lg border border-[var(--line)] px-3 py-1.5 text-xs font-medium text-[var(--muted)] hover:border-red-300 hover:text-red-600"
                    >
                        Log out
                    </button>
                </div>
            </div>
        </header>
    );
}
