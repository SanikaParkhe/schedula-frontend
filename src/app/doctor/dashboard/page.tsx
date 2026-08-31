"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DoctorPortalNav } from "@/features/doctor/components/DoctorPortalNav";
import { getDashboard } from "@/features/doctor/api/doctor-dashboard";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import type { DoctorUser } from "@/types/doctor-auth";
import type { DoctorAppointment } from "@/types/appointment";
import Link from "next/link";

interface Summary {
    pending: number;
    confirmed: number;
    upcomingTotal: number;
    availableToday: number;
    bookedToday: number;
    today: string;
}

function StatusBadge({ status }: { status: DoctorAppointment["status"] }) {
    const map = {
        pending: { variant: "warning" as const, label: "Pending" },
        confirmed: { variant: "success" as const, label: "Confirmed" },
        cancelled: { variant: "error" as const, label: "Cancelled" },
    };
    const { variant, label } = map[status];
    return <Badge variant={variant}>{label}</Badge>;
}

function StatCard({ label, value, sub }: { label: string; value: number | string; sub?: string }) {
    return (
        <div className="rounded-xl border border-[var(--line)] bg-white p-5">
            <p className="text-sm font-medium text-[var(--muted)]">{label}</p>
            <p className="mt-1 text-3xl font-bold text-[var(--ink)]">{value}</p>
            {sub && <p className="mt-0.5 text-xs text-[var(--muted)]">{sub}</p>}
        </div>
    );
}

function formatDate(iso: string) {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", {
        weekday: "short", month: "short", day: "numeric",
    });
}

export default function DoctorDashboardPage() {
    const router = useRouter();
    const [doctor, setDoctor] = useState<DoctorUser | null>(null);
    const [summary, setSummary] = useState<Summary | null>(null);
    const [upcoming, setUpcoming] = useState<DoctorAppointment[]>([]);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
        const raw = sessionStorage.getItem("doctor_user");
        if (!raw) { router.push("/doctor/login"); return; }
        const doc = JSON.parse(raw) as DoctorUser;

        getDashboard(doc.id)
            .then(({ summary: s, upcomingAppointments }) => {
                setDoctor(doc);
                setSummary(s);
                setUpcoming(upcomingAppointments);
                setStatus("ready");
            })
            .catch(() => setStatus("error"));
    }, [router]);

    const todayFormatted = summary?.today
        ? new Date(summary.today + "T00:00:00").toLocaleDateString("en-IN", { weekday: "long", month: "long", day: "numeric", year: "numeric" })
        : "";

    return (
        <>
            <DoctorPortalNav doctor={doctor} />
            <main className="min-h-screen bg-[var(--canvas)]">
                <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">

                    {/* Welcome header */}
                    <div className="mb-6">
                        <p className="text-sm text-[var(--muted)]">{todayFormatted}</p>
                        <h1 className="mt-1 text-2xl font-semibold text-[var(--ink)]">
                            Good day, {doctor?.name ?? "Doctor"} 👋
                        </h1>
                    </div>

                    {status === "loading" && (
                        <div className="flex items-center justify-center py-24" aria-busy="true">
                            <Spinner size="lg" label="Loading dashboard…" />
                        </div>
                    )}

                    {status === "error" && (
                        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-6 py-4 text-sm text-red-700">
                            Unable to load dashboard. Please refresh the page.
                        </div>
                    )}

                    {status === "ready" && summary && (
                        <div className="space-y-6">
                            {/* Stat cards */}
                            <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
                                <StatCard label="Upcoming" value={summary.upcomingTotal} sub="total scheduled" />
                                <StatCard label="Pending" value={summary.pending} sub="awaiting confirmation" />
                                <StatCard label="Confirmed" value={summary.confirmed} sub="ready to see" />
                                <StatCard label="Today's slots" value={`${summary.bookedToday} / ${summary.availableToday + summary.bookedToday}`} sub="booked / total" />
                            </div>

                            {/* Quick actions */}
                            <div className="flex flex-wrap gap-3">
                                <Link href="/doctor/profile" className="rounded-lg border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)]">
                                    My Profile
                                </Link>
                                <Link href="/doctor/appointments" className="rounded-lg border border-[var(--line)] bg-white px-4 py-2.5 text-sm font-medium text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)]">
                                    View All Appointments
                                </Link>
                            </div>

                            {/* Upcoming appointments */}
                            <section aria-labelledby="upcoming-heading">
                                <div className="mb-3 flex items-center justify-between">
                                    <h2 id="upcoming-heading" className="text-base font-semibold text-[var(--ink)]">
                                        Upcoming Appointments
                                    </h2>
                                    <Link href="/doctor/appointments" className="text-sm font-medium text-[var(--brand)] hover:underline">
                                        View all →
                                    </Link>
                                </div>

                                {upcoming.length === 0 ? (
                                    <div className="rounded-xl border border-dashed border-[var(--line)] bg-white px-6 py-10 text-center">
                                        <p className="text-sm font-medium text-[var(--ink)]">No upcoming appointments</p>
                                        <p className="mt-1 text-xs text-[var(--muted)]">Create availability so patients can book with you.</p>
                                        <Link href="/doctor/profile" className="mt-4 inline-block rounded-lg bg-[var(--brand)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--brand-deep)]">
                                            Manage Availability
                                        </Link>
                                    </div>
                                ) : (
                                    <div className="divide-y divide-[var(--line)] overflow-hidden rounded-xl border border-[var(--line)] bg-white">
                                        {upcoming.map((appt) => (
                                            <div key={appt.id} className="flex flex-col gap-2 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                                                <div className="flex items-center gap-3">
                                                    {/* Avatar */}
                                                    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800">
                                                        {appt.patientName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-medium text-[var(--ink)]">{appt.patientName}</p>
                                                        <p className="text-xs text-[var(--muted)]">{appt.reason}</p>
                                                    </div>
                                                </div>
                                                <div className="flex flex-wrap items-center gap-3 sm:gap-4">
                                                    <div className="text-right">
                                                        <p className="text-sm font-medium text-[var(--ink)]">{formatDate(appt.date)}</p>
                                                        <p className="text-xs text-[var(--muted)]">{appt.time}</p>
                                                    </div>
                                                    <StatusBadge status={appt.status} />
                                                </div>
                                            </div>
                                        ))}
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
