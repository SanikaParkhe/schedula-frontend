"use client";
import React from "react";
import Link from "next/link";
import type { BookingConfirmation } from "@/types/booking";

interface BookingConfirmationProps {
    booking: BookingConfirmation;
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-[var(--muted)]">{label}</dt>
            <dd className="text-right text-sm font-medium text-[var(--ink)]">{value}</dd>
        </div>
    );
}

export function BookingConfirmationCard({ booking }: BookingConfirmationProps) {
    const formattedDate = new Date(booking.date).toLocaleDateString("en-IN", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });

    return (
        <div className="space-y-6">
            {/* Success hero */}
            <div className="flex flex-col items-center gap-3 py-6 text-center">
                <div className="grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600">
                    <svg width="32" height="32" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                        <circle cx="16" cy="16" r="15" stroke="currentColor" strokeWidth="1.8" />
                        <path d="M10 16.5l4 4 8-8" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <div>
                    <h1 className="text-xl font-semibold text-[var(--ink)]">Appointment Confirmed!</h1>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                        Your appointment has been booked. Please arrive 10 minutes early.
                    </p>
                    <span className="mt-2 inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
                        ID: {booking.id}
                    </span>
                </div>
            </div>

            {/* Details */}
            <div className="rounded-xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Appointment Summary
                </h2>
                <dl className="divide-y divide-[var(--line)]">
                    <Row label="Doctor" value={booking.doctorName} />
                    <Row label="Specialty" value={booking.specialty} />
                    <Row label="Hospital" value={booking.hospital} />
                    <Row label="Location" value={booking.location} />
                    <Row label="Date" value={formattedDate} />
                    <Row label="Time" value={booking.time} />
                </dl>
            </div>

            <div className="rounded-xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-2 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Patient Information
                </h2>
                <dl className="divide-y divide-[var(--line)]">
                    <Row label="Name" value={booking.patientName} />
                    <Row label="Phone" value={booking.phone} />
                    <Row label="Email" value={booking.email} />
                    <Row label="Reason" value={booking.reason} />
                </dl>
            </div>

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row">
                <Link
                    href="/doctors"
                    className="flex-1 rounded-lg bg-[var(--brand)] px-4 py-3 text-center text-sm font-semibold text-white hover:bg-[var(--brand-deep)]"
                >
                    Back to Doctors
                </Link>
                <Link
                    href="/"
                    className="flex-1 rounded-lg border border-[var(--line)] px-4 py-3 text-center text-sm font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)]"
                >
                    Go to Dashboard
                </Link>
            </div>
        </div>
    );
}
