"use client";
import React from "react";
import type { Doctor } from "@/types/doctor";
import type { BookingForm } from "@/types/booking";
import { Spinner } from "@/components/ui/Spinner";

type PatientFields = Pick<BookingForm, "patientName" | "phone" | "email" | "reason">;

interface ReviewAppointmentProps {
    doctor: Doctor;
    date: string;
    slotTime: string;
    patient: PatientFields;
    onEdit: () => void;
    onConfirm: () => void;
    isSubmitting: boolean;
    error?: string;
}

function Row({ label, value }: { label: string; value: string }) {
    return (
        <div className="flex items-start justify-between gap-4 py-3">
            <dt className="shrink-0 text-sm text-[var(--muted)]">{label}</dt>
            <dd className="text-right text-sm font-medium text-[var(--ink)]">{value}</dd>
        </div>
    );
}

export function ReviewAppointment({
    doctor,
    date,
    slotTime,
    patient,
    onEdit,
    onConfirm,
    isSubmitting,
    error,
}: ReviewAppointmentProps) {
    const formattedDate = new Date(date).toLocaleDateString("en-IN", {
        weekday: "long",
        month: "long",
        day: "numeric",
        year: "numeric",
    });

    return (
        <div className="space-y-5">
            {/* Doctor section */}
            <div className="rounded-xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Appointment Details
                </h2>
                <dl className="divide-y divide-[var(--line)]">
                    <Row label="Doctor" value={doctor.name} />
                    <Row label="Specialty" value={doctor.specialty} />
                    <Row label="Hospital" value={doctor.hospital} />
                    <Row label="Location" value={doctor.location} />
                    <Row label="Date" value={formattedDate} />
                    <Row label="Time" value={slotTime} />
                </dl>
            </div>

            {/* Patient section */}
            <div className="rounded-xl border border-[var(--line)] bg-white p-5">
                <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--muted)]">
                    Patient Information
                </h2>
                <dl className="divide-y divide-[var(--line)]">
                    <Row label="Name" value={patient.patientName} />
                    <Row label="Phone" value={patient.phone} />
                    <Row label="Email" value={patient.email} />
                    <Row label="Reason" value={patient.reason} />
                </dl>
            </div>

            {/* Consultation fee note */}
            <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm">
                <span className="text-[var(--muted)]">Consultation fee</span>
                <span className="font-semibold text-[var(--brand-deep)]">₹{doctor.consultationFee}</span>
            </div>

            {/* Error */}
            {error && (
                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    {error}
                </div>
            )}

            {/* Actions */}
            <div className="flex flex-col gap-3 sm:flex-row">
                <button
                    type="button"
                    onClick={onEdit}
                    disabled={isSubmitting}
                    className="flex-1 rounded-lg border border-[var(--line)] px-4 py-3 text-sm font-semibold text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)] disabled:opacity-60"
                >
                    Edit Details
                </button>
                <button
                    type="button"
                    onClick={onConfirm}
                    disabled={isSubmitting}
                    className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {isSubmitting ? (
                        <>
                            <Spinner size="sm" label="Confirming…" />
                            Confirming…
                        </>
                    ) : (
                        "Confirm Appointment"
                    )}
                </button>
            </div>
        </div>
    );
}
