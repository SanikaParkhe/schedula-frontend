"use client";
import React, { useEffect, useState } from "react";
import type { Doctor } from "@/types/doctor";
import type { Specialty } from "@/types/doctor";
import { getDoctors } from "@/features/doctors/api/doctors";
import { DoctorList } from "@/features/doctors/components/DoctorList";
import { SpecialtyFilter } from "@/features/doctors/components/SpecialtyFilter";
import { SearchBar } from "@/features/doctors/components/SearchBar";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { EmptyState } from "@/components/ui/EmptyState";
import { Navbar } from "@/components/layout/Navbar";

type Status = "loading" | "ready" | "error";

export default function DoctorsPage() {
    const [doctors, setDoctors] = useState<Doctor[]>([]);
    const [status, setStatus] = useState<Status>("loading");
    const [specialty, setSpecialty] = useState<Specialty | "All">("All");
    const [query, setQuery] = useState("");
    const [retryCount, setRetryCount] = useState(0);

    useEffect(() => {
        let active = true;
        async function fetchDocs() {
            try {
                const data = await getDoctors({
                    specialty: specialty === "All" ? undefined : specialty,
                    q: query || undefined,
                });
                if (active) {
                    setDoctors(data);
                    setStatus("ready");
                }
            } catch {
                if (active) setStatus("error");
            }
        }
        fetchDocs();
        return () => { active = false; };
    }, [specialty, query, retryCount]);

    function handleSpecialtyChange(next: Specialty | "All") {
        setStatus("loading");
        setSpecialty(next);
    }

    function handleQueryChange(next: string) {
        setStatus("loading");
        setQuery(next);
    }

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-[var(--canvas)]">
                <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">
                    {/* Page header */}
                    <section className="mb-8" aria-labelledby="page-title">
                        <p className="text-sm font-medium text-[var(--brand)]">Find a Doctor</p>
                        <h1
                            id="page-title"
                            className="mt-1 text-3xl font-semibold tracking-tight text-[var(--ink)] sm:text-4xl"
                        >
                            Book an Appointment
                        </h1>
                        <p className="mt-2 max-w-xl text-[var(--muted)]">
                            Search from our network of trusted specialists and book your next visit in minutes.
                        </p>
                    </section>

                    {/* Filters */}
                    <div className="mb-6 space-y-4">
                        <SearchBar value={query} onChange={handleQueryChange} />
                        <SpecialtyFilter selected={specialty} onChange={handleSpecialtyChange} />
                    </div>

                    {/* Results */}
                    {status === "loading" && (
                        <div
                            className="flex flex-col items-center gap-3 py-20"
                            aria-busy="true"
                            aria-label="Finding available doctors…"
                        >
                            <Spinner size="lg" label="Finding available doctors…" />
                            <p className="text-sm text-[var(--muted)]">Finding available doctors…</p>
                        </div>
                    )}

                    {status === "error" && (
                        <ErrorState
                            heading="Unable to load doctors."
                            message="Please try again."
                            onRetry={() => { setStatus("loading"); setRetryCount(c => c + 1); }}
                        />
                    )}

                    {status === "ready" && doctors.length === 0 && (
                        <EmptyState
                            heading="No doctors found for this specialty."
                            message="Try a different specialty or clear your search."
                            action={{
                                label: "Clear filters",
                                onClick: () => {
                                    setSpecialty("All");
                                    setQuery("");
                                },
                            }}
                        />
                    )}

                    {status === "ready" && doctors.length > 0 && (
                        <>
                            <p className="mb-4 text-sm text-[var(--muted)]">
                                Showing <span className="font-semibold text-[var(--ink)]">{doctors.length}</span>{" "}
                                {doctors.length === 1 ? "doctor" : "doctors"}
                            </p>
                            <DoctorList doctors={doctors} />
                        </>
                    )}
                </div>
            </main>
        </>
    );
}
