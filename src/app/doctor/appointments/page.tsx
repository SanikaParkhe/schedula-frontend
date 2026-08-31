"use client";
import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { DoctorPortalNav } from "@/features/doctor/components/DoctorPortalNav";
import { getDoctorAppointments } from "@/features/doctor/api/doctor-dashboard";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import type { DoctorUser } from "@/types/doctor-auth";
import type { DoctorAppointment } from "@/types/appointment";

function StatusBadge({ status }: { status: DoctorAppointment["status"] }) {
    const map = {
        pending: { variant: "warning" as const, label: "Pending" },
        confirmed: { variant: "success" as const, label: "Confirmed" },
        cancelled: { variant: "error" as const, label: "Cancelled" },
    };
    const { variant, label } = map[status];
    return <Badge variant={variant}>{label}</Badge>;
}

function formatDate(iso: string) {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

type Filter = "all" | "upcoming" | "past" | "pending" | "confirmed" | "cancelled";

export default function DoctorAppointmentsPage() {
    const router = useRouter();
    const [doctor, setDoctor] = useState<DoctorUser | null>(null);
    const [appointments, setAppointments] = useState<DoctorAppointment[]>([]);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    const [filter, setFilter] = useState<Filter>("upcoming");
    const [search, setSearch] = useState("");

    useEffect(() => {
        const raw = sessionStorage.getItem("doctor_user");
        if (!raw) { router.push("/doctor/login"); return; }
        const doc = JSON.parse(raw) as DoctorUser;
        getDoctorAppointments(doc.id)
            .then((data) => { setDoctor(doc); setAppointments(data); setStatus("ready"); })
            .catch(() => setStatus("error"));
    }, [router]);

    const todayISO = new Date().toISOString().split("T")[0];

    const filtered = appointments
        .filter((a) => {
            if (filter === "upcoming") return a.date >= todayISO;
            if (filter === "past") return a.date < todayISO;
            if (filter === "pending") return a.status === "pending";
            if (filter === "confirmed") return a.status === "confirmed";
            if (filter === "cancelled") return a.status === "cancelled";
            return true;
        })
        .filter((a) => {
            if (!search.trim()) return true;
            const q = search.toLowerCase();
            return (
                a.patientName.toLowerCase().includes(q) ||
                a.reason?.toLowerCase().includes(q) ||
                a.date.includes(q)
            );
        })
        .sort((a, b) => b.date.localeCompare(a.date) || b.time.localeCompare(a.time));

    const filterLabels: Record<Filter, string> = {
        all: "All",
        upcoming: "Upcoming",
        past: "Past",
        pending: "Pending",
        confirmed: "Confirmed",
        cancelled: "Cancelled",
    };

    return (
        <>
            <DoctorPortalNav doctor={doctor} />
            <main className="min-h-screen bg-[var(--canvas)]">
                <div className="mx-auto max-w-5xl px-4 py-8 sm:px-8">

                    {/* Header row */}
                    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                        <h1 className="text-xl font-semibold text-[var(--ink)]">Appointments</h1>
                        <input
                            type="search"
                            id="appt-search"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search by name, reason or date…"
                            className="w-full rounded-lg border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] sm:w-72"
                            aria-label="Search appointments"
                        />
                    </div>

                    {/* Filter tabs */}
                    <div className="mb-4 flex flex-wrap gap-1">
                        {(Object.keys(filterLabels) as Filter[]).map((f) => (
                            <button key={f} type="button" onClick={() => setFilter(f)}
                                className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${filter === f ? "bg-[var(--brand)] text-white" : "border border-[var(--line)] bg-white text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                                {filterLabels[f]}
                            </button>
                        ))}
                    </div>

                    {status === "loading" && (
                        <div className="flex items-center justify-center py-24"><Spinner size="lg" label="Loading appointments…" /></div>
                    )}

                    {status === "error" && (
                        <p role="alert" className="text-sm text-red-600">Unable to load appointments. Please refresh.</p>
                    )}

                    {status === "ready" && (
                        <>
                            {filtered.length === 0 ? (
                                <div className="rounded-xl border border-dashed border-[var(--line)] bg-white px-6 py-12 text-center">
                                    <p className="text-sm font-medium text-[var(--ink)]">No appointments found</p>
                                    <p className="mt-1 text-xs text-[var(--muted)]">
                                        {search ? "Try a different search." : "No appointments in this category yet."}
                                    </p>
                                </div>
                            ) : (
                                <div className="overflow-hidden rounded-2xl border border-[var(--line)] bg-white">
                                    {/* Table header */}
                                    <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr] gap-4 border-b border-[var(--line)] bg-[var(--canvas)] px-5 py-3 text-xs font-semibold uppercase tracking-wider text-[var(--muted)] sm:grid">
                                        <span>Patient</span>
                                        <span>Date</span>
                                        <span>Time</span>
                                        <span>Reason</span>
                                        <span>Status</span>
                                    </div>

                                    <ul className="divide-y divide-[var(--line)]" aria-label="Appointments list">
                                        {filtered.map((appt) => (
                                            <li key={appt.id}>
                                                {/* Desktop row */}
                                                <div className="hidden grid-cols-[2fr_1fr_1fr_1fr_1fr] items-center gap-4 px-5 py-4 hover:bg-[var(--canvas)/50] sm:grid">
                                                    <div className="flex items-center gap-3">
                                                        <div className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-emerald-100 text-xs font-semibold text-emerald-800">
                                                            {appt.patientName.split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm font-medium text-[var(--ink)]">{appt.patientName}</p>
                                                            {appt.phone && <p className="text-xs text-[var(--muted)]">{appt.phone}</p>}
                                                        </div>
                                                    </div>
                                                    <span className="text-sm text-[var(--ink)]">{formatDate(appt.date)}</span>
                                                    <span className="text-sm text-[var(--ink)]">{appt.time}</span>
                                                    <span className="truncate text-sm text-[var(--muted)]">{appt.reason ?? "—"}</span>
                                                    <StatusBadge status={appt.status} />
                                                </div>

                                                {/* Mobile card */}
                                                <div className="flex flex-col gap-2 px-4 py-4 sm:hidden">
                                                    <div className="flex items-center justify-between">
                                                        <span className="font-medium text-[var(--ink)]">{appt.patientName}</span>
                                                        <StatusBadge status={appt.status} />
                                                    </div>
                                                    <p className="text-xs text-[var(--muted)]">{formatDate(appt.date)} · {appt.time}</p>
                                                    {appt.reason && <p className="text-xs text-[var(--ink)]">{appt.reason}</p>}
                                                </div>
                                            </li>
                                        ))}
                                    </ul>

                                    <div className="border-t border-[var(--line)] px-5 py-3 text-xs text-[var(--muted)]">
                                        Showing {filtered.length} of {appointments.length} appointments
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </>
    );
}
