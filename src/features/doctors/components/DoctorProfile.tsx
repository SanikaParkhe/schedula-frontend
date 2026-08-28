"use client";
import React from "react";
import type { Doctor } from "@/types/doctor";
import { Badge } from "@/components/ui/Badge";

interface DoctorProfileProps {
    doctor: Doctor;
}

function StarFull() {
    return (
        <svg width="15" height="15" viewBox="0 0 15 15" fill="#f59e0b" aria-hidden="true">
            <path d="M7.5 1l1.6 3.25L13 4.85l-2.75 2.68.65 3.78L7.5 9.565l-3.4 1.745.65-3.78L2 4.85l3.9-.6L7.5 1z" />
        </svg>
    );
}

export function DoctorProfile({ doctor }: DoctorProfileProps) {
    return (
        <div className="rounded-xl border border-[var(--line)] bg-white p-6">
            {/* Hero */}
            <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center">
                <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-emerald-100 text-2xl font-bold text-[var(--brand-deep)]">
                    {doctor.avatarInitials}
                </div>
                <div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">{doctor.name}</h1>
                    <p className="mt-0.5 text-[var(--muted)]">{doctor.specialty}</p>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                        <span className="flex items-center gap-1.5">
                            {[...Array(5)].map((_, i) => (
                                <span
                                    key={i}
                                    className={i < Math.round(doctor.rating) ? "opacity-100" : "opacity-25"}
                                >
                                    <StarFull />
                                </span>
                            ))}
                            <span className="ml-1 text-sm font-semibold">{doctor.rating.toFixed(1)}</span>
                            <span className="text-sm text-[var(--muted)]">({doctor.reviewCount} reviews)</span>
                        </span>
                    </div>
                </div>
            </div>

            {/* Divider */}
            <div className="my-5 border-t border-[var(--line)]" />

            {/* Details grid */}
            <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                    <dt className="text-[var(--muted)]">Hospital / Clinic</dt>
                    <dd className="mt-0.5 font-medium text-[var(--ink)]">{doctor.hospital}</dd>
                </div>
                <div>
                    <dt className="text-[var(--muted)]">Location</dt>
                    <dd className="mt-0.5 font-medium text-[var(--ink)]">{doctor.location}</dd>
                </div>
                <div>
                    <dt className="text-[var(--muted)]">Experience</dt>
                    <dd className="mt-0.5 font-medium text-[var(--ink)]">{doctor.experience} years</dd>
                </div>
                <div>
                    <dt className="text-[var(--muted)]">Consultation Fee</dt>
                    <dd className="mt-0.5 font-medium text-[var(--ink)]">₹{doctor.consultationFee}</dd>
                </div>
                <div className="sm:col-span-2">
                    <dt className="text-[var(--muted)]">Languages</dt>
                    <dd className="mt-1.5 flex flex-wrap gap-1.5">
                        {doctor.languages.map((lang) => (
                            <Badge key={lang} variant="neutral">{lang}</Badge>
                        ))}
                    </dd>
                </div>
                <div className="sm:col-span-2">
                    <dt className="text-[var(--muted)]">About</dt>
                    <dd className="mt-0.5 leading-relaxed text-[var(--ink)]">{doctor.bio}</dd>
                </div>
            </dl>
        </div>
    );
}
