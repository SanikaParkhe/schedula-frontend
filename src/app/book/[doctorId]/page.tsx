"use client";
import React, { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import type { Doctor } from "@/types/doctor";
import type { BookingForm } from "@/types/booking";
import { getDoctorById } from "@/features/doctors/api/doctors";
import { createBooking } from "@/features/booking/api/booking";
import { PatientDetailsForm } from "@/features/booking/components/PatientDetailsForm";
import { ReviewAppointment } from "@/features/booking/components/ReviewAppointment";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { Navbar } from "@/components/layout/Navbar";
import Link from "next/link";

type Step = "details" | "review";
type PatientFields = Pick<BookingForm, "patientName" | "phone" | "email" | "reason">;

function StepIndicator({ step }: { step: Step }) {
    return (
        <nav aria-label="Booking steps" className="mb-8 flex items-center gap-3">
            {(["details", "review"] as Step[]).map((s, i) => {
                const labels: Record<Step, string> = { details: "Patient Details", review: "Review" };
                const isActive = s === step;
                const isPast = (step === "review" && s === "details");
                return (
                    <React.Fragment key={s}>
                        {i > 0 && <div className="h-px flex-1 bg-[var(--line)]" />}
                        <div className="flex items-center gap-2">
                            <div
                                className={`grid h-6 w-6 place-items-center rounded-full text-xs font-bold ${isPast
                                        ? "bg-emerald-500 text-white"
                                        : isActive
                                            ? "bg-[var(--brand)] text-white"
                                            : "border border-[var(--line)] text-[var(--muted)]"
                                    }`}
                                aria-current={isActive ? "step" : undefined}
                            >
                                {isPast ? "✓" : i + 1}
                            </div>
                            <span className={`hidden text-sm font-medium sm:block ${isActive ? "text-[var(--ink)]" : "text-[var(--muted)]"}`}>
                                {labels[s]}
                            </span>
                        </div>
                    </React.Fragment>
                );
            })}
        </nav>
    );
}

export default function BookingPage() {
    const { doctorId } = useParams<{ doctorId: string }>();
    const searchParams = useSearchParams();
    const router = useRouter();

    const date = searchParams.get("date") ?? "";
    const slotId = searchParams.get("slotId") ?? "";
    const slotTime = decodeURIComponent(searchParams.get("slotTime") ?? "");

    const [doctor, setDoctor] = useState<Doctor | null>(null);
    const [docStatus, setDocStatus] = useState<"loading" | "ready" | "error">("loading");
    const [step, setStep] = useState<Step>("details");
    const [patientFields, setPatientFields] = useState<PatientFields | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState("");

    useEffect(() => {
        if (!doctorId) return;
        getDoctorById(doctorId)
            .then((d) => { setDoctor(d); setDocStatus("ready"); })
            .catch(() => setDocStatus("error"));
    }, [doctorId]);

    function handleDetailsNext(data: PatientFields) {
        setPatientFields(data);
        setStep("review");
    }

    async function handleConfirm() {
        if (!doctor || !patientFields) return;
        setIsSubmitting(true);
        setSubmitError("");
        try {
            const booking = await createBooking({
                doctorId: doctor.id,
                date,
                slotId,
                slotTime,
                ...patientFields,
            });
            router.push(`/confirmation/${booking.id}`);
        } catch (err) {
            setSubmitError(err instanceof Error ? err.message : "Booking failed. Please try again.");
            setIsSubmitting(false);
        }
    }

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-[var(--canvas)]">
                <div className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
                    {/* Back link */}
                    <Link
                        href={doctor ? `/doctors/${doctor.id}` : "/doctors"}
                        className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]"
                    >
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                            <path d="M10 12L6 8l4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        Back
                    </Link>

                    {/* Page title */}
                    <div className="mb-6">
                        <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">Book Appointment</h1>
                        {doctor && (
                            <p className="mt-1 text-sm text-[var(--muted)]">
                                {doctor.name} · {date} · {slotTime}
                            </p>
                        )}
                    </div>

                    <StepIndicator step={step} />

                    {docStatus === "loading" && (
                        <div className="flex justify-center py-12" aria-busy="true">
                            <Spinner size="lg" label="Loading…" />
                        </div>
                    )}

                    {docStatus === "error" && (
                        <ErrorState heading="Could not load doctor details." message="Please go back and try again." />
                    )}

                    {docStatus === "ready" && doctor && (
                        <>
                            {step === "details" && (
                                <div className="rounded-xl border border-[var(--line)] bg-white p-6">
                                    <h2 className="mb-5 text-base font-semibold text-[var(--ink)]">Patient Details</h2>
                                    <PatientDetailsForm initial={patientFields ?? undefined} onNext={handleDetailsNext} />
                                </div>
                            )}

                            {step === "review" && patientFields && (
                                <ReviewAppointment
                                    doctor={doctor}
                                    date={date}
                                    slotTime={slotTime}
                                    patient={patientFields}
                                    onEdit={() => setStep("details")}
                                    onConfirm={handleConfirm}
                                    isSubmitting={isSubmitting}
                                    error={submitError}
                                />
                            )}
                        </>
                    )}
                </div>
            </main>
        </>
    );
}
