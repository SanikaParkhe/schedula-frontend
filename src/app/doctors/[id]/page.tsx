"use client";
import React, { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import type { Doctor } from "@/types/doctor";
import type { TimeSlot, DayAvailability } from "@/types/availability";
import { getDoctorById, getDoctorAvailability } from "@/features/doctors/api/doctors";
import { DoctorProfile } from "@/features/doctors/components/DoctorProfile";
import { DatePicker } from "@/features/doctors/components/DatePicker";
import { TimeSlotGrid } from "@/features/doctors/components/TimeSlotGrid";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { Navbar } from "@/components/layout/Navbar";
import Link from "next/link";

function todayISO(): string {
    return new Date("2026-08-28").toISOString().split("T")[0];
}

export default function DoctorDetailPage() {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();

    const [doctor, setDoctor] = useState<Doctor | null>(null);
    const [doctorStatus, setDoctorStatus] = useState<"loading" | "ready" | "error">("loading");

    const [selectedDate, setSelectedDate] = useState(todayISO());
    const [availability, setAvailability] = useState<DayAvailability | null>(null);
    const [availStatus, setAvailStatus] = useState<"loading" | "ready" | "error">("loading");

    const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

    // Load doctor
    useEffect(() => {
        if (!id) return;
        getDoctorById(id)
            .then((d) => { setDoctor(d); setDoctorStatus("ready"); })
            .catch(() => setDoctorStatus("error"));
    }, [id]);

    // Load availability whenever date changes
    useEffect(() => {
        if (!id) return;
        getDoctorAvailability(id, selectedDate)
            .then((a) => { setAvailability(a); setAvailStatus("ready"); })
            .catch(() => setAvailStatus("error"));
    }, [id, selectedDate]);

    function handleBook() {
        if (!doctor || !selectedSlot) return;
        router.push(
            `/book/${doctor.id}?date=${selectedDate}&slotId=${selectedSlot.id}&slotTime=${encodeURIComponent(selectedSlot.time)}`
        );
    }

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-[var(--canvas)]">
                <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">
                    {/* Back link */}
                    <Link
                        href="/doctors"
                        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Back to doctors
                    </Link>

                    {doctorStatus === "loading" && (
                        <div className="flex items-center justify-center py-24" aria-busy="true">
                            <Spinner size="lg" label="Loading doctor profile…" />
                        </div>
                    )}

                    {doctorStatus === "error" && (
                        <ErrorState
                            heading="Doctor not found."
                            message="This profile may have moved or is unavailable."
                            onRetry={() => router.push("/doctors")}
                        />
                    )}

                    {doctorStatus === "ready" && doctor && (
                        <div className="space-y-6">
                            {/* Profile card */}
                            <DoctorProfile doctor={doctor} />

                            {/* Availability section */}
                            <section aria-labelledby="availability-title" className="rounded-xl border border-[var(--line)] bg-white p-6">
                                <h2 id="availability-title" className="mb-5 text-lg font-semibold text-[var(--ink)]">
                                    Book an Appointment
                                </h2>

                                {/* Date picker */}
                                <div className="mb-5">
                                    <p className="mb-3 text-sm font-medium text-[var(--muted)]">Select a date</p>
                                    <DatePicker
                                        selected={selectedDate}
                                        onSelect={(d) => {
                                            setAvailStatus("loading");
                                            setSelectedSlot(null);
                                            setSelectedDate(d);
                                        }}
                                    />
                                </div>

                                {/* Time slots */}
                                <div>
                                    <p className="mb-3 text-sm font-medium text-[var(--muted)]">
                                        Available times on{" "}
                                        {new Date(selectedDate).toLocaleDateString("en-IN", {
                                            weekday: "long",
                                            month: "long",
                                            day: "numeric",
                                        })}
                                    </p>

                                    {availStatus === "loading" && (
                                        <div className="flex items-center gap-2 py-6 text-sm text-[var(--muted)]" aria-busy="true">
                                            <Spinner size="sm" />
                                            Loading slots…
                                        </div>
                                    )}

                                    {availStatus === "error" && (
                                        <ErrorState
                                            heading="Unable to load availability."
                                            message="Please try again."
                                            onRetry={() => {
                                                setAvailStatus("loading");
                                                getDoctorAvailability(id, selectedDate)
                                                    .then((a) => { setAvailability(a); setAvailStatus("ready"); })
                                                    .catch(() => setAvailStatus("error"));
                                            }}
                                        />
                                    )}

                                    {availStatus === "ready" && availability && (
                                        <TimeSlotGrid
                                            slots={availability.slots}
                                            selectedSlotId={selectedSlot?.id ?? null}
                                            onSelect={setSelectedSlot}
                                        />
                                    )}
                                </div>

                                {/* CTA */}
                                {availStatus === "ready" && (
                                    <div className="mt-6">
                                        <button
                                            type="button"
                                            disabled={!selectedSlot}
                                            onClick={handleBook}
                                            className="w-full rounded-lg bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-40 sm:w-auto sm:min-w-48"
                                        >
                                            {selectedSlot ? `Book ${selectedSlot.time}` : "Select a time slot"}
                                        </button>
                                        {selectedSlot && (
                                            <p className="mt-2 text-xs text-[var(--muted)]">
                                                You&apos;ll review the details before confirming.
                                            </p>
                                        )}
                                    </div>
                                )}
                            </section>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
