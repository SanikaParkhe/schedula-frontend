"use client";
import React, { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { DoctorPortalNav } from "@/features/doctor/components/DoctorPortalNav";
import { getDoctorProfile, updateDoctorProfile } from "@/features/doctor/api/doctor-profile";
import { getDoctorSlots, createAvailabilityRule, deleteSlot } from "@/features/doctor/api/doctor-availability";
import { Spinner } from "@/components/ui/Spinner";
import { Badge } from "@/components/ui/Badge";
import type { DoctorUser } from "@/types/doctor-auth";
import type { BookableSlot, AvailabilityRule, RecurringWeekday } from "@/types/availability";

const SPECIALTIES = ["General Medicine", "Dermatology", "Cardiology", "Pediatrics", "Orthopedics"] as const;
const WEEKDAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

type Tab = "profile" | "availability";
type SlotFilter = "all" | "available" | "booked" | "past";
type AvailType = "one-time" | "recurring";
type SaveStatus = "idle" | "saving" | "success" | "error";

function formatDate(iso: string) {
    return new Date(iso + "T00:00:00").toLocaleDateString("en-IN", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}

function SlotStatusBadge({ status }: { status: BookableSlot["status"] }) {
    const map = { available: { variant: "success" as const, label: "Available" }, booked: { variant: "brand" as const, label: "Booked" }, past: { variant: "neutral" as const, label: "Past" } };
    const { variant, label } = map[status];
    return <Badge variant={variant}>{label}</Badge>;
}

export default function DoctorProfilePage() {
    const router = useRouter();
    const [doctor, setDoctor] = useState<DoctorUser | null>(null);
    const [tab, setTab] = useState<Tab>("profile");
    const [editMode, setEditMode] = useState(false);
    const [editForm, setEditForm] = useState<Partial<DoctorUser>>({});
    const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
    const [saveError, setSaveError] = useState("");
    const [loadStatus, setLoadStatus] = useState<"loading" | "ready" | "error">("loading");

    // Availability state
    const [slots, setSlots] = useState<BookableSlot[]>([]);
    const [slotsLoading, setSlotsLoading] = useState(false);
    const [slotFilter, setSlotFilter] = useState<SlotFilter>("all");
    const [showCreateForm, setShowCreateForm] = useState(false);
    const [availType, setAvailType] = useState<AvailType>("one-time");
    const [createStatus, setCreateStatus] = useState<"idle" | "creating" | "success" | "error">("idle");
    const [createError, setCreateError] = useState("");
    const [createdCount, setCreatedCount] = useState(0);
    // One-time form
    const [otDate, setOtDate] = useState("");
    const [otStart, setOtStart] = useState("09:00");
    const [otEnd, setOtEnd] = useState("12:00");
    const [otDuration, setOtDuration] = useState(30);
    // Recurring form
    const [recWeekdays, setRecWeekdays] = useState<RecurringWeekday[]>([]);
    const [recStart, setRecStart] = useState("09:00");
    const [recEnd, setRecEnd] = useState("12:00");
    const [recDuration, setRecDuration] = useState(30);
    const [recStartDate, setRecStartDate] = useState("");
    const [recEndDate, setRecEndDate] = useState("");

    const loadSlots = useCallback((id: string) => {
        setSlotsLoading(true);
        getDoctorSlots(id)
            .then(setSlots)
            .catch(() => { })
            .finally(() => setSlotsLoading(false));
    }, []);

    useEffect(() => {
        const raw = sessionStorage.getItem("doctor_user");
        if (!raw) { router.push("/doctor/login"); return; }
        const cached = JSON.parse(raw) as DoctorUser;
        getDoctorProfile(cached.id)
            .then((d) => { setDoctor(d); setLoadStatus("ready"); loadSlots(d.id); })
            .catch(() => setLoadStatus("error"));
    }, [router, loadSlots]);

    function startEdit() {
        if (!doctor) return;
        setEditForm({ ...doctor });
        setEditMode(true);
        setSaveStatus("idle");
        setSaveError("");
    }

    function cancelEdit() {
        setEditMode(false);
        setSaveStatus("idle");
    }

    async function handleSave(e: React.FormEvent) {
        e.preventDefault();
        if (!doctor) return;
        setSaveStatus("saving");
        setSaveError("");
        try {
            const updated = await updateDoctorProfile(doctor.id, editForm);
            setDoctor(updated);
            sessionStorage.setItem("doctor_user", JSON.stringify(updated));
            setSaveStatus("success");
            setTimeout(() => { setEditMode(false); setSaveStatus("idle"); }, 1400);
        } catch (err) {
            setSaveError(err instanceof Error ? err.message : "Failed to save changes.");
            setSaveStatus("error");
        }
    }

    async function handleCreateAvailability(e: React.FormEvent) {
        e.preventDefault();
        if (!doctor) return;
        setCreateStatus("creating");
        setCreateError("");
        try {
            let rule: AvailabilityRule;
            if (availType === "one-time") {
                if (!otDate || !otStart || !otEnd) { setCreateError("Date, start time and end time are required."); setCreateStatus("error"); return; }
                if (otStart >= otEnd) { setCreateError("End time must be after start time."); setCreateStatus("error"); return; }
                rule = { type: "one-time", date: otDate, startTime: otStart, endTime: otEnd, slotDuration: otDuration };
            } else {
                if (!recWeekdays.length || !recStartDate || !recEndDate) { setCreateError("Select weekdays and a date range."); setCreateStatus("error"); return; }
                if (recStart >= recEnd) { setCreateError("End time must be after start time."); setCreateStatus("error"); return; }
                if (recStartDate > recEndDate) { setCreateError("End date must be after start date."); setCreateStatus("error"); return; }
                rule = { type: "recurring", weekdays: recWeekdays, startTime: recStart, endTime: recEnd, slotDuration: recDuration, startDate: recStartDate, endDate: recEndDate };
            }
            const created = await createAvailabilityRule(doctor.id, rule);
            setCreatedCount(created.length);
            setCreateStatus("success");
            loadSlots(doctor.id);
            setTimeout(() => { setShowCreateForm(false); setCreateStatus("idle"); setCreatedCount(0); }, 2000);
        } catch (err) {
            setCreateError(err instanceof Error ? err.message : "Could not create availability.");
            setCreateStatus("error");
        }
    }

    async function handleDeleteSlot(slotId: string) {
        if (!doctor) return;
        try {
            await deleteSlot(doctor.id, slotId);
            setSlots((prev) => prev.filter((s) => s.id !== slotId));
        } catch (err) {
            alert(err instanceof Error ? err.message : "Could not delete slot.");
        }
    }

    const filteredSlots = slots.filter((s) => slotFilter === "all" || s.status === slotFilter);

    const fieldCls = "w-full rounded-lg border border-[var(--line)] bg-white px-3.5 py-2.5 text-sm text-[var(--ink)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] disabled:bg-[var(--canvas)] disabled:text-[var(--muted)]";

    return (
        <>
            <DoctorPortalNav doctor={doctor} />
            <main className="min-h-screen bg-[var(--canvas)]">
                <div className="mx-auto max-w-4xl px-4 py-8 sm:px-8">

                    <h1 className="mb-6 text-xl font-semibold text-[var(--ink)]">My Profile</h1>

                    {loadStatus === "loading" && (
                        <div className="flex items-center justify-center py-24"><Spinner size="lg" /></div>
                    )}
                    {loadStatus === "error" && (
                        <p role="alert" className="text-sm text-red-600">Unable to load profile. Please refresh.</p>
                    )}

                    {loadStatus === "ready" && doctor && (
                        <div className="space-y-5">
                            {/* Tabs */}
                            <div className="flex gap-1 rounded-xl bg-[var(--canvas)] p-1 w-fit border border-[var(--line)]">
                                {(["profile", "availability"] as Tab[]).map((t) => (
                                    <button key={t} type="button" onClick={() => setTab(t)}
                                        className={`rounded-lg px-5 py-2 text-sm font-medium transition-colors capitalize ${tab === t ? "bg-white text-[var(--brand)] shadow-sm" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                                        {t === "profile" ? "Profile" : "Availability"}
                                    </button>
                                ))}
                            </div>

                            {/* ── PROFILE TAB ── */}
                            {tab === "profile" && (
                                <div className="rounded-2xl border border-[var(--line)] bg-white p-6 sm:p-8">
                                    <div className="mb-6 flex items-center justify-between">
                                        <div className="flex items-center gap-4">
                                            <div className="grid h-14 w-14 place-items-center rounded-full bg-[var(--brand)] text-xl font-bold text-white">
                                                {doctor.avatarInitials}
                                            </div>
                                            <div>
                                                <p className="text-lg font-semibold text-[var(--ink)]">{doctor.name}</p>
                                                <p className="text-sm text-[var(--muted)]">{doctor.specialty} · {doctor.hospital}</p>
                                            </div>
                                        </div>
                                        {!editMode && (
                                            <button type="button" onClick={startEdit} className="rounded-lg border border-[var(--line)] px-4 py-2 text-sm font-medium text-[var(--ink)] hover:border-[var(--brand)] hover:text-[var(--brand)]">
                                                Edit Profile
                                            </button>
                                        )}
                                    </div>

                                    {!editMode ? (
                                        /* ── VIEW MODE ── */
                                        <div className="grid gap-6 sm:grid-cols-2">
                                            {[
                                                { label: "Specialty", val: doctor.specialty },
                                                { label: "Qualification", val: doctor.qualification ?? "—" },
                                                { label: "Experience", val: `${doctor.experience} years` },
                                                { label: "License Number", val: doctor.licenseNumber ?? "—" },
                                                { label: "Hospital / Clinic", val: doctor.hospital },
                                                { label: "Location", val: doctor.location },
                                                { label: "Email", val: doctor.email },
                                                { label: "Phone", val: doctor.phone ?? "—" },
                                                { label: "Consultation Fee", val: doctor.consultationFee ? `₹${doctor.consultationFee}` : "—" },
                                                { label: "Languages", val: doctor.languages?.join(", ") ?? "—" },
                                            ].map(({ label, val }) => (
                                                <div key={label}>
                                                    <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">{label}</p>
                                                    <p className="mt-0.5 text-sm text-[var(--ink)]">{val}</p>
                                                </div>
                                            ))}
                                            <div className="sm:col-span-2">
                                                <p className="text-xs font-medium uppercase tracking-wider text-[var(--muted)]">Bio</p>
                                                <p className="mt-0.5 text-sm text-[var(--ink)] leading-relaxed">{doctor.bio}</p>
                                            </div>
                                        </div>
                                    ) : (
                                        /* ── EDIT MODE ── */
                                        <form onSubmit={handleSave} noValidate className="space-y-5">
                                            {saveStatus === "error" && saveError && (
                                                <div role="alert" className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{saveError}</div>
                                            )}
                                            {saveStatus === "success" && (
                                                <div role="status" className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">Profile updated successfully!</div>
                                            )}
                                            <div className="grid gap-4 sm:grid-cols-2">
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-name" className="block text-sm font-medium text-[var(--ink)]">Full name</label>
                                                    <input id="edit-name" className={fieldCls} value={editForm.name ?? ""} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-specialty" className="block text-sm font-medium text-[var(--ink)]">Specialty</label>
                                                    <select id="edit-specialty" className={fieldCls} value={editForm.specialty ?? ""} onChange={(e) => setEditForm((f) => ({ ...f, specialty: e.target.value as (typeof SPECIALTIES)[number] }))}>
                                                        {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
                                                    </select>
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-qual" className="block text-sm font-medium text-[var(--ink)]">Qualification</label>
                                                    <input id="edit-qual" className={fieldCls} value={editForm.qualification ?? ""} onChange={(e) => setEditForm((f) => ({ ...f, qualification: e.target.value }))} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-exp" className="block text-sm font-medium text-[var(--ink)]">Experience (years)</label>
                                                    <input id="edit-exp" type="number" min="0" className={fieldCls} value={editForm.experience ?? 0} onChange={(e) => setEditForm((f) => ({ ...f, experience: Number(e.target.value) }))} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-hospital" className="block text-sm font-medium text-[var(--ink)]">Hospital / Clinic</label>
                                                    <input id="edit-hospital" className={fieldCls} value={editForm.hospital ?? ""} onChange={(e) => setEditForm((f) => ({ ...f, hospital: e.target.value }))} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-location" className="block text-sm font-medium text-[var(--ink)]">Location</label>
                                                    <input id="edit-location" className={fieldCls} value={editForm.location ?? ""} onChange={(e) => setEditForm((f) => ({ ...f, location: e.target.value }))} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-phone" className="block text-sm font-medium text-[var(--ink)]">Phone</label>
                                                    <input id="edit-phone" type="tel" className={fieldCls} value={editForm.phone ?? ""} onChange={(e) => setEditForm((f) => ({ ...f, phone: e.target.value }))} />
                                                </div>
                                                <div className="space-y-1.5">
                                                    <label htmlFor="edit-fee" className="block text-sm font-medium text-[var(--ink)]">Consultation fee (₹)</label>
                                                    <input id="edit-fee" type="number" min="0" className={fieldCls} value={editForm.consultationFee ?? 0} onChange={(e) => setEditForm((f) => ({ ...f, consultationFee: Number(e.target.value) }))} />
                                                </div>
                                                <div className="space-y-1.5 sm:col-span-2">
                                                    <label htmlFor="edit-bio" className="block text-sm font-medium text-[var(--ink)]">Bio</label>
                                                    <textarea id="edit-bio" rows={4} className={fieldCls + " resize-none"} value={editForm.bio ?? ""} onChange={(e) => setEditForm((f) => ({ ...f, bio: e.target.value }))} />
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 pt-2">
                                                <button type="submit" disabled={saveStatus === "saving" || saveStatus === "success"} className="flex items-center gap-2 rounded-lg bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] disabled:opacity-60">
                                                    {saveStatus === "saving" ? (<><Spinner size="sm" />Saving…</>) : "Save Changes"}
                                                </button>
                                                <button type="button" onClick={cancelEdit} className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]">
                                                    Cancel
                                                </button>
                                            </div>
                                        </form>
                                    )}
                                </div>
                            )}

                            {/* ── AVAILABILITY TAB ── */}
                            {tab === "availability" && (
                                <div className="space-y-5">
                                    {/* Create availability form */}
                                    {!showCreateForm ? (
                                        <div className="flex justify-end">
                                            <button type="button" onClick={() => setShowCreateForm(true)} className="rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-deep)]">
                                                + Create Availability
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="rounded-2xl border border-[var(--line)] bg-white p-6">
                                            <h2 className="mb-4 text-base font-semibold text-[var(--ink)]">New Availability</h2>

                                            {/* Type tabs */}
                                            <div className="mb-5 flex gap-1 rounded-xl bg-[var(--canvas)] p-1 w-fit border border-[var(--line)]">
                                                {(["one-time", "recurring"] as AvailType[]).map((t) => (
                                                    <button key={t} type="button" onClick={() => setAvailType(t)}
                                                        className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${availType === t ? "bg-white text-[var(--brand)] shadow-sm" : "text-[var(--muted)] hover:text-[var(--ink)]"}`}>
                                                        {t === "one-time" ? "One-Time" : "Recurring"}
                                                    </button>
                                                ))}
                                            </div>

                                            {createStatus === "success" && (
                                                <div role="status" className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                                                    ✓ {createdCount} availability slot{createdCount !== 1 ? "s" : ""} created successfully!
                                                </div>
                                            )}
                                            {createStatus === "error" && createError && (
                                                <div role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{createError}</div>
                                            )}

                                            <form onSubmit={handleCreateAvailability} noValidate className="space-y-4">
                                                {availType === "one-time" && (
                                                    <>
                                                        <div className="space-y-1.5">
                                                            <label htmlFor="ot-date" className="block text-sm font-medium text-[var(--ink)]">Date <span className="text-red-500">*</span></label>
                                                            <input id="ot-date" type="date" value={otDate} onChange={(e) => setOtDate(e.target.value)} min={new Date().toISOString().split("T")[0]} className={fieldCls} />
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-4">
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="ot-start" className="block text-sm font-medium text-[var(--ink)]">Start time <span className="text-red-500">*</span></label>
                                                                <input id="ot-start" type="time" value={otStart} onChange={(e) => setOtStart(e.target.value)} className={fieldCls} />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="ot-end" className="block text-sm font-medium text-[var(--ink)]">End time <span className="text-red-500">*</span></label>
                                                                <input id="ot-end" type="time" value={otEnd} onChange={(e) => setOtEnd(e.target.value)} className={fieldCls} />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="ot-dur" className="block text-sm font-medium text-[var(--ink)]">Slot duration</label>
                                                                <select id="ot-dur" value={otDuration} onChange={(e) => setOtDuration(Number(e.target.value))} className={fieldCls}>
                                                                    <option value={15}>15 min</option>
                                                                    <option value={30}>30 min</option>
                                                                    <option value={45}>45 min</option>
                                                                    <option value={60}>60 min</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                        {/* Summary preview */}
                                                        {otDate && otStart && otEnd && otStart < otEnd && (
                                                            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
                                                                <span className="font-medium">Preview:</span> {formatDate(otDate)}, {otStart} – {otEnd}, {otDuration}-min slots
                                                            </div>
                                                        )}
                                                    </>
                                                )}

                                                {availType === "recurring" && (
                                                    <>
                                                        <div className="space-y-2">
                                                            <p className="text-sm font-medium text-[var(--ink)]">Repeat on days <span className="text-red-500">*</span></p>
                                                            <div className="flex flex-wrap gap-2">
                                                                {WEEKDAY_LABELS.map((day, i) => {
                                                                    const dow = i as RecurringWeekday;
                                                                    const selected = recWeekdays.includes(dow);
                                                                    return (
                                                                        <button key={day} type="button" aria-pressed={selected}
                                                                            onClick={() => setRecWeekdays((prev) => selected ? prev.filter((d) => d !== dow) : [...prev, dow])}
                                                                            className={`rounded-full border px-3 py-1.5 text-xs font-medium transition-colors ${selected ? "border-[var(--brand)] bg-[var(--brand)] text-white" : "border-[var(--line)] bg-white text-[var(--muted)] hover:border-[var(--brand)] hover:text-[var(--brand)]"}`}>
                                                                            {day}
                                                                        </button>
                                                                    );
                                                                })}
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-3 gap-4">
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="rec-start" className="block text-sm font-medium text-[var(--ink)]">Start time</label>
                                                                <input id="rec-start" type="time" value={recStart} onChange={(e) => setRecStart(e.target.value)} className={fieldCls} />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="rec-end" className="block text-sm font-medium text-[var(--ink)]">End time</label>
                                                                <input id="rec-end" type="time" value={recEnd} onChange={(e) => setRecEnd(e.target.value)} className={fieldCls} />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="rec-dur" className="block text-sm font-medium text-[var(--ink)]">Slot duration</label>
                                                                <select id="rec-dur" value={recDuration} onChange={(e) => setRecDuration(Number(e.target.value))} className={fieldCls}>
                                                                    <option value={15}>15 min</option>
                                                                    <option value={30}>30 min</option>
                                                                    <option value={45}>45 min</option>
                                                                    <option value={60}>60 min</option>
                                                                </select>
                                                            </div>
                                                        </div>
                                                        <div className="grid grid-cols-2 gap-4">
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="rec-sdate" className="block text-sm font-medium text-[var(--ink)]">Start date <span className="text-red-500">*</span></label>
                                                                <input id="rec-sdate" type="date" value={recStartDate} onChange={(e) => setRecStartDate(e.target.value)} min={new Date().toISOString().split("T")[0]} className={fieldCls} />
                                                            </div>
                                                            <div className="space-y-1.5">
                                                                <label htmlFor="rec-edate" className="block text-sm font-medium text-[var(--ink)]">End date <span className="text-red-500">*</span></label>
                                                                <input id="rec-edate" type="date" value={recEndDate} onChange={(e) => setRecEndDate(e.target.value)} min={recStartDate || new Date().toISOString().split("T")[0]} className={fieldCls} />
                                                            </div>
                                                        </div>
                                                        {/* Summary preview */}
                                                        {recWeekdays.length > 0 && recStart && recEnd && recStart < recEnd && recStartDate && recEndDate && recStartDate <= recEndDate && (
                                                            <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-800">
                                                                <span className="font-medium">Preview:</span> Every {recWeekdays.map((d) => WEEKDAY_LABELS[d]).join(", ")}, {recStart}–{recEnd}, {recDuration}-min slots, {recStartDate} to {recEndDate}
                                                            </div>
                                                        )}
                                                    </>
                                                )}

                                                <div className="flex items-center gap-3 pt-2">
                                                    <button type="submit" disabled={createStatus === "creating" || createStatus === "success"} className="flex items-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] disabled:opacity-60">
                                                        {createStatus === "creating" ? (<><Spinner size="sm" label="Creating availability…" />Creating availability…</>) : "Create Availability"}
                                                    </button>
                                                    <button type="button" onClick={() => { setShowCreateForm(false); setCreateStatus("idle"); setCreateError(""); }} className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-medium text-[var(--muted)] hover:text-[var(--ink)]">
                                                        Cancel
                                                    </button>
                                                </div>
                                            </form>
                                        </div>
                                    )}

                                    {/* Slot list */}
                                    <div className="rounded-2xl border border-[var(--line)] bg-white">
                                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--line)] px-5 py-4">
                                            <h2 className="text-sm font-semibold text-[var(--ink)]">Your Slots</h2>
                                            <div className="flex gap-1">
                                                {(["all", "available", "booked", "past"] as SlotFilter[]).map((f) => (
                                                    <button key={f} type="button" onClick={() => setSlotFilter(f)}
                                                        className={`rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors ${slotFilter === f ? "bg-[var(--brand)] text-white" : "text-[var(--muted)] hover:bg-[var(--canvas)] hover:text-[var(--ink)]"}`}>
                                                        {f}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>

                                        {slotsLoading && (
                                            <div className="flex items-center justify-center py-12"><Spinner /></div>
                                        )}

                                        {!slotsLoading && filteredSlots.length === 0 && (
                                            <div className="px-5 py-10 text-center">
                                                <p className="text-sm font-medium text-[var(--ink)]">No slots found</p>
                                                <p className="mt-1 text-xs text-[var(--muted)]">
                                                    {slotFilter === "all" ? "Create availability to start accepting bookings." : `No ${slotFilter} slots.`}
                                                </p>
                                            </div>
                                        )}

                                        {!slotsLoading && filteredSlots.length > 0 && (
                                            <ul className="divide-y divide-[var(--line)] max-h-[480px] overflow-y-auto">
                                                {filteredSlots.map((slot) => (
                                                    <li key={slot.id} className={`flex items-center justify-between gap-3 px-5 py-3.5 ${slot.status === "past" ? "opacity-50" : ""}`}>
                                                        <div className="flex items-center gap-3">
                                                            <div className="text-sm">
                                                                <p className="font-medium text-[var(--ink)]">{formatDate(slot.date)}</p>
                                                                <p className="text-xs text-[var(--muted)]">{slot.startTime} – {slot.endTime} · {slot.durationMinutes} min</p>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-3">
                                                            <SlotStatusBadge status={slot.status} />
                                                            {slot.status !== "booked" && slot.status !== "past" && (
                                                                <button type="button" aria-label={`Delete slot at ${slot.startTime}`}
                                                                    onClick={() => handleDeleteSlot(slot.id)}
                                                                    className="rounded-lg border border-[var(--line)] px-2.5 py-1 text-xs text-[var(--muted)] hover:border-red-300 hover:text-red-600">
                                                                    Delete
                                                                </button>
                                                            )}
                                                            {slot.status === "booked" && (
                                                                <span className="text-xs text-[var(--muted)] italic">Has appointment</span>
                                                            )}
                                                        </div>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}
