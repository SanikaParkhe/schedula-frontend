"use client";
import React from "react";
import Link from "next/link";
import type { Doctor } from "@/types/doctor";
import { Badge } from "@/components/ui/Badge";

interface DoctorCardProps {
    doctor: Doctor;
}

function StarRating({ rating, reviewCount }: { rating: number; reviewCount: number }) {
    return (
        <span className="flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="#f59e0b" aria-hidden="true">
                <path d="M7 1l1.545 3.13 3.455.502-2.5 2.436.59 3.438L7 8.885 3.91 10.506l.59-3.438L2 4.632l3.455-.502L7 1z" />
            </svg>
            <span className="text-sm font-semibold text-[var(--ink)]">{rating.toFixed(1)}</span>
            <span className="text-xs text-[var(--muted)]">({reviewCount})</span>
        </span>
    );
}

export function DoctorCard({ doctor }: DoctorCardProps) {
    return (
        <article className="flex flex-col rounded-xl border border-[var(--line)] bg-white p-5 transition-shadow hover:shadow-md">
            {/* Header */}
            <div className="flex items-start gap-4">
                <div className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-emerald-100 text-lg font-semibold text-[var(--brand-deep)]">
                    {doctor.avatarInitials}
                </div>
                <div className="min-w-0 flex-1">
                    <h2 className="truncate font-semibold text-[var(--ink)]">{doctor.name}</h2>
                    <p className="text-sm text-[var(--muted)]">{doctor.specialty}</p>
                    <div className="mt-1.5">
                        <StarRating rating={doctor.rating} reviewCount={doctor.reviewCount} />
                    </div>
                </div>
            </div>

            {/* Details */}
            <dl className="mt-4 grid gap-2 text-sm">
                <div className="flex items-center gap-2 text-[var(--muted)]">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="shrink-0">
                        <path d="M7 1.5C4.515 1.5 2.5 3.515 2.5 6c0 3.375 4.5 7 4.5 7s4.5-3.625 4.5-7c0-2.485-2.015-4.5-4.5-4.5z" stroke="currentColor" strokeWidth="1.2" />
                        <circle cx="7" cy="6" r="1.5" stroke="currentColor" strokeWidth="1.2" />
                    </svg>
                    <span className="truncate">{doctor.hospital} · {doctor.location}</span>
                </div>
                <div className="flex items-center gap-2 text-[var(--muted)]">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true" className="shrink-0">
                        <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                        <path d="M7 4v3l2 1.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                    <span>{doctor.experience} years experience</span>
                </div>
            </dl>

            {/* Chips */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge variant="brand">{doctor.specialty}</Badge>
                <span className="text-xs text-[var(--muted)]">₹{doctor.consultationFee} / visit</span>
                {doctor.nextAvailable && (
                    <span className="ml-auto text-xs text-emerald-700">
                        Next: {new Date(doctor.nextAvailable).toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric" })}
                    </span>
                )}
            </div>

            {/* Actions */}
            <div className="mt-5 flex gap-3">
                <Link
                    href={`/doctors/${doctor.id}`}
                    className="flex-1 rounded-lg border border-[var(--line)] px-3 py-2.5 text-center text-sm font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
                >
                    View Profile
                </Link>
                <Link
                    href={`/doctors/${doctor.id}`}
                    className="flex-1 rounded-lg bg-[var(--brand)] px-3 py-2.5 text-center text-sm font-semibold text-white hover:bg-[var(--brand-deep)]"
                >
                    Book Appointment
                </Link>
            </div>
        </article>
    );
}
