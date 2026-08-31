"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { registerDoctor } from "@/features/doctor/api/doctor-auth";
import { Spinner } from "@/components/ui/Spinner";
import type { DoctorRegistrationForm as FormData } from "@/types/doctor-auth";

const SPECIALTIES = ["General Medicine", "Dermatology", "Cardiology", "Pediatrics", "Orthopedics"] as const;

type Section = "personal" | "professional" | "contact" | "account";
type Status = "idle" | "loading" | "success" | "error";

function validateEmail(email: string) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? "" : "Enter a valid email address."; }
function validatePhone(phone: string) { return /^[\d\s\+\-\(\)]{7,}$/.test(phone.trim()) ? "" : "Enter a valid phone number."; }

const SECTION_LABELS: Record<Section, string> = {
    personal: "Personal",
    professional: "Professional",
    contact: "Contact",
    account: "Account",
};

export function DoctorRegisterForm() {
    const router = useRouter();
    const [section, setSection] = useState<Section>("personal");
    const [status, setStatus] = useState<Status>("idle");
    const [serverError, setServerError] = useState("");

    const [form, setForm] = useState<Partial<FormData>>({
        specialty: "General Medicine",
        experience: 0,
        consultationFee: 0,
    });

    function set<K extends keyof FormData>(key: K, value: FormData[K]) {
        setForm((prev) => ({ ...prev, [key]: value }));
    }

    const sections: Section[] = ["personal", "professional", "contact", "account"];
    const currentIdx = sections.indexOf(section);

    function goNext() {
        const errors = validateCurrentSection();
        if (errors.length) { setHasAttemptedNext(true); return; }
        setHasAttemptedNext(false);
        if (currentIdx < sections.length - 1) setSection(sections[currentIdx + 1]);
    }

    function goPrev() {
        if (currentIdx > 0) setSection(sections[currentIdx - 1]);
    }

    const [hasAttemptedNext, setHasAttemptedNext] = useState(false);

    function validateCurrentSection(): string[] {
        const errs: string[] = [];
        if (section === "personal") {
            if (!form.name?.trim()) errs.push("name");
        }
        if (section === "professional") {
            if (!form.specialty) errs.push("specialty");
            if (!form.qualification?.trim()) errs.push("qualification");
            if (!form.hospital?.trim()) errs.push("hospital");
            if (!form.location?.trim()) errs.push("location");
            if (!form.bio?.trim()) errs.push("bio");
        }
        if (section === "contact") {
            if (!form.email?.trim() || validateEmail(form.email)) errs.push("email");
            if (!form.phone?.trim() || validatePhone(form.phone ?? "")) errs.push("phone");
        }
        if (section === "account") {
            if (!form.password || form.password.length < 8) errs.push("password");
            if (form.password !== form.confirmPassword) errs.push("confirmPassword");
        }
        return errs;
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        const lastErrs = validateCurrentSection();
        if (lastErrs.length) { setHasAttemptedNext(true); return; }

        setStatus("loading");
        setServerError("");
        try {
            await registerDoctor(form as FormData);
            setStatus("success");
            setTimeout(() => router.push("/doctor/login"), 1800);
        } catch (err) {
            setServerError(err instanceof Error ? err.message : "Registration failed. Please try again.");
            setStatus("error");
        }
    }

    const fieldCls = (hasError: boolean) =>
        `w-full rounded-lg border px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${hasError ? "border-red-400 bg-red-50/40" : "border-[var(--line)] bg-white"}`;

    const showErr = hasAttemptedNext;

    if (status === "success") {
        return (
            <div className="flex flex-col items-center gap-3 py-8 text-center">
                <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100">
                    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                        <path d="M20 6L9 17l-5-5" stroke="#059669" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                </div>
                <p className="font-semibold text-[var(--ink)]">Account created successfully!</p>
                <p className="text-sm text-[var(--muted)]">Redirecting you to sign in…</p>
            </div>
        );
    }

    return (
        <form onSubmit={handleSubmit} noValidate>
            {/* Section tabs */}
            <div className="mb-6 flex gap-1 rounded-xl bg-[var(--canvas)] p-1" role="tablist" aria-label="Registration sections">
                {sections.map((s, i) => (
                    <button
                        key={s}
                        type="button"
                        role="tab"
                        aria-selected={section === s}
                        onClick={() => { if (i <= currentIdx) setSection(s); }}
                        className={`flex-1 rounded-lg py-1.5 text-xs font-medium transition-colors ${section === s
                            ? "bg-white text-[var(--brand)] shadow-sm"
                            : i < currentIdx
                                ? "text-[var(--muted)] hover:text-[var(--ink)]"
                                : "cursor-not-allowed text-[var(--line)]"
                            }`}
                    >
                        {i < currentIdx ? "✓ " : ""}{SECTION_LABELS[s]}
                    </button>
                ))}
            </div>

            {/* Server error */}
            {serverError && (
                <div role="alert" className="mb-4 flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <svg className="mt-0.5 shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M8 5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <circle cx="8" cy="11" r="0.75" fill="currentColor" />
                    </svg>
                    {serverError}
                </div>
            )}

            {/* ── PERSONAL ─────────────────────────────────────────── */}
            {section === "personal" && (
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="reg-name" className="block text-sm font-medium text-[var(--ink)]">Full name <span className="text-red-500">*</span></label>
                        <input id="reg-name" type="text" value={form.name ?? ""} onChange={(e) => set("name", e.target.value)}
                            className={fieldCls(showErr && !form.name?.trim())} placeholder="Dr. Jane Smith" />
                        {showErr && !form.name?.trim() && <p className="text-xs text-red-600">Required.</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label htmlFor="reg-gender" className="block text-sm font-medium text-[var(--ink)]">Gender</label>
                            <select id="reg-gender" value={form.gender ?? ""} onChange={(e) => set("gender", e.target.value as FormData["gender"])}
                                className={fieldCls(false)}>
                                <option value="">Prefer not to say</option>
                                <option value="male">Male</option>
                                <option value="female">Female</option>
                                <option value="other">Other</option>
                            </select>
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="reg-dob" className="block text-sm font-medium text-[var(--ink)]">Date of birth</label>
                            <input id="reg-dob" type="date" value={form.dob ?? ""} onChange={(e) => set("dob", e.target.value)} max="2005-12-31"
                                className={fieldCls(false)} />
                        </div>
                    </div>
                </div>
            )}

            {/* ── PROFESSIONAL ─────────────────────────────────────── */}
            {section === "professional" && (
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="reg-specialty" className="block text-sm font-medium text-[var(--ink)]">Specialty <span className="text-red-500">*</span></label>
                        <select id="reg-specialty" value={form.specialty} onChange={(e) => set("specialty", e.target.value as FormData["specialty"])}
                            className={fieldCls(showErr && !form.specialty)}>
                            {SPECIALTIES.map((s) => <option key={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label htmlFor="reg-qual" className="block text-sm font-medium text-[var(--ink)]">Qualification <span className="text-red-500">*</span></label>
                            <input id="reg-qual" type="text" value={form.qualification ?? ""} onChange={(e) => set("qualification", e.target.value)}
                                className={fieldCls(showErr && !form.qualification?.trim())} placeholder="MBBS, MD" />
                            {showErr && !form.qualification?.trim() && <p className="text-xs text-red-600">Required.</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="reg-exp" className="block text-sm font-medium text-[var(--ink)]">Years of experience</label>
                            <input id="reg-exp" type="number" min="0" max="60" value={form.experience ?? 0} onChange={(e) => set("experience", Number(e.target.value))}
                                className={fieldCls(false)} />
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="reg-license" className="block text-sm font-medium text-[var(--ink)]">License number</label>
                        <input id="reg-license" type="text" value={form.licenseNumber ?? ""} onChange={(e) => set("licenseNumber", e.target.value)}
                            className={fieldCls(false)} placeholder="MCI-XXXXXXXX" />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label htmlFor="reg-hospital" className="block text-sm font-medium text-[var(--ink)]">Hospital / Clinic <span className="text-red-500">*</span></label>
                            <input id="reg-hospital" type="text" value={form.hospital ?? ""} onChange={(e) => set("hospital", e.target.value)}
                                className={fieldCls(showErr && !form.hospital?.trim())} placeholder="City General Hospital" />
                            {showErr && !form.hospital?.trim() && <p className="text-xs text-red-600">Required.</p>}
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="reg-location" className="block text-sm font-medium text-[var(--ink)]">Location <span className="text-red-500">*</span></label>
                            <input id="reg-location" type="text" value={form.location ?? ""} onChange={(e) => set("location", e.target.value)}
                                className={fieldCls(showErr && !form.location?.trim())} placeholder="Mumbai, MH" />
                            {showErr && !form.location?.trim() && <p className="text-xs text-red-600">Required.</p>}
                        </div>
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="reg-bio" className="block text-sm font-medium text-[var(--ink)]">Professional bio <span className="text-red-500">*</span></label>
                        <textarea id="reg-bio" rows={3} value={form.bio ?? ""} onChange={(e) => set("bio", e.target.value)}
                            className={fieldCls(showErr && !form.bio?.trim()) + " resize-none"} placeholder="Brief professional summary…" />
                        {showErr && !form.bio?.trim() && <p className="text-xs text-red-600">Required.</p>}
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                            <label htmlFor="reg-fee" className="block text-sm font-medium text-[var(--ink)]">Consultation fee (₹)</label>
                            <input id="reg-fee" type="number" min="0" value={form.consultationFee ?? 0} onChange={(e) => set("consultationFee", Number(e.target.value))}
                                className={fieldCls(false)} />
                        </div>
                        <div className="space-y-1.5">
                            <label htmlFor="reg-langs" className="block text-sm font-medium text-[var(--ink)]">Languages <span className="text-red-500">*</span></label>
                            <input id="reg-langs" type="text" value={form.languages ?? ""} onChange={(e) => set("languages", e.target.value)}
                                className={fieldCls(false)} placeholder="English, Hindi" />
                            <p className="text-xs text-[var(--muted)]">Comma-separated</p>
                        </div>
                    </div>
                </div>
            )}

            {/* ── CONTACT ──────────────────────────────────────────── */}
            {section === "contact" && (
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="reg-email" className="block text-sm font-medium text-[var(--ink)]">Email address <span className="text-red-500">*</span></label>
                        <input id="reg-email" type="email" value={form.email ?? ""} onChange={(e) => set("email", e.target.value)}
                            className={fieldCls(showErr && !!validateEmail(form.email ?? ""))} placeholder="doctor@hospital.com" />
                        {showErr && validateEmail(form.email ?? "") && <p className="text-xs text-red-600">{validateEmail(form.email ?? "")}</p>}
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="reg-phone" className="block text-sm font-medium text-[var(--ink)]">Phone number <span className="text-red-500">*</span></label>
                        <input id="reg-phone" type="tel" value={form.phone ?? ""} onChange={(e) => set("phone", e.target.value)}
                            className={fieldCls(showErr && !!validatePhone(form.phone ?? ""))} placeholder="+91 98200 XXXXX" />
                        {showErr && validatePhone(form.phone ?? "") && <p className="text-xs text-red-600">{validatePhone(form.phone ?? "")}</p>}
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="reg-address" className="block text-sm font-medium text-[var(--ink)]">Clinic address</label>
                        <textarea id="reg-address" rows={2} value={form.address ?? ""} onChange={(e) => set("address", e.target.value)}
                            className={fieldCls(false) + " resize-none"} placeholder="123 Medical Lane, City" />
                    </div>
                </div>
            )}

            {/* ── ACCOUNT ──────────────────────────────────────────── */}
            {section === "account" && (
                <div className="space-y-4">
                    <div className="space-y-1.5">
                        <label htmlFor="reg-pwd" className="block text-sm font-medium text-[var(--ink)]">Password <span className="text-red-500">*</span></label>
                        <input id="reg-pwd" type="password" value={form.password ?? ""} onChange={(e) => set("password", e.target.value)}
                            className={fieldCls(showErr && (!form.password || form.password.length < 8))} placeholder="Min. 8 characters" />
                        {showErr && (!form.password || form.password.length < 8) && <p className="text-xs text-red-600">Password must be at least 8 characters.</p>}
                    </div>
                    <div className="space-y-1.5">
                        <label htmlFor="reg-confirm" className="block text-sm font-medium text-[var(--ink)]">Confirm password <span className="text-red-500">*</span></label>
                        <input id="reg-confirm" type="password" value={form.confirmPassword ?? ""} onChange={(e) => set("confirmPassword", e.target.value)}
                            className={fieldCls(showErr && form.password !== form.confirmPassword)} placeholder="Repeat password" />
                        {showErr && form.password !== form.confirmPassword && <p className="text-xs text-red-600">Passwords do not match.</p>}
                    </div>
                </div>
            )}

            {/* Navigation buttons */}
            <div className="mt-6 flex items-center justify-between gap-3">
                {currentIdx > 0 ? (
                    <button type="button" onClick={goPrev} className="rounded-lg border border-[var(--line)] px-4 py-2.5 text-sm font-medium text-[var(--muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]">
                        Back
                    </button>
                ) : (
                    <Link href="/doctor/login" className="text-sm text-[var(--muted)] hover:text-[var(--ink)]">
                        Already have an account? Sign in
                    </Link>
                )}

                {currentIdx < sections.length - 1 ? (
                    <button type="button" onClick={goNext} className="rounded-lg bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-deep)]">
                        Next: {SECTION_LABELS[sections[currentIdx + 1]]}
                    </button>
                ) : (
                    <button type="submit" disabled={status === "loading"} className="flex items-center gap-2 rounded-lg bg-[var(--brand)] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] disabled:opacity-60 disabled:cursor-not-allowed">
                        {status === "loading" ? (<><Spinner size="sm" label="Creating account…" /> Creating account…</>) : "Create Account"}
                    </button>
                )}
            </div>
        </form>
    );
}
