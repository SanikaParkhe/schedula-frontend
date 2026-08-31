"use client";
import React, { useState } from "react";
import type { BookingForm } from "@/types/booking";

type Fields = Pick<BookingForm, "patientName" | "phone" | "email" | "reason">;
type Touched = Partial<Record<keyof Fields, boolean>>;

interface PatientDetailsFormProps {
    initial?: Partial<Fields>;
    onNext: (data: Fields) => void;
}

function validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validatePhone(phone: string): boolean {
    return /^\+?[\d\s\-()]{7,15}$/.test(phone.trim());
}

export function PatientDetailsForm({ initial, onNext }: PatientDetailsFormProps) {
    const [form, setForm] = useState<Fields>({
        patientName: initial?.patientName ?? "",
        phone: initial?.phone ?? "",
        email: initial?.email ?? "",
        reason: initial?.reason ?? "",
    });
    const [touched, setTouched] = useState<Touched>({});

    const errors: Partial<Record<keyof Fields, string>> = {};
    if (touched.patientName && form.patientName.trim().length < 2)
        errors.patientName = "Please enter your full name.";
    if (touched.phone && !validatePhone(form.phone))
        errors.phone = "Enter a valid phone number.";
    if (touched.email && !validateEmail(form.email))
        errors.email = "Enter a valid email address.";
    if (touched.reason && form.reason.trim().length < 5)
        errors.reason = "Please describe your reason for visiting.";

    function touch(field: keyof Fields) {
        setTouched((t) => ({ ...t, [field]: true }));
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setTouched({ patientName: true, phone: true, email: true, reason: true });
        if (Object.keys(errors).length === 0) {
            const allValid =
                form.patientName.trim().length >= 2 &&
                validatePhone(form.phone) &&
                validateEmail(form.email) &&
                form.reason.trim().length >= 5;
            if (allValid) onNext(form);
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Full name */}
            <div className="space-y-1.5">
                <label htmlFor="patientName" className="block text-sm font-medium text-[var(--ink)]">
                    Full name <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                    id="patientName"
                    type="text"
                    autoComplete="name"
                    value={form.patientName}
                    onChange={(e) => setForm((f) => ({ ...f, patientName: e.target.value }))}
                    onBlur={() => touch("patientName")}
                    aria-invalid={!!errors.patientName}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${errors.patientName ? "border-red-400 bg-red-50/40" : "border-[var(--line)]"}`}
                    placeholder="Sanika Parkhe"
                />
                {errors.patientName && <p className="text-xs text-red-600">{errors.patientName}</p>}
            </div>

            {/* Phone */}
            <div className="space-y-1.5">
                <label htmlFor="phone" className="block text-sm font-medium text-[var(--ink)]">
                    Phone number <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                    id="phone"
                    type="tel"
                    autoComplete="tel"
                    value={form.phone}
                    onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                    onBlur={() => touch("phone")}
                    aria-invalid={!!errors.phone}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${errors.phone ? "border-red-400 bg-red-50/40" : "border-[var(--line)]"}`}
                    placeholder="+91 98765 43210"
                />
                {errors.phone && <p className="text-xs text-red-600">{errors.phone}</p>}
            </div>

            {/* Email */}
            <div className="space-y-1.5">
                <label htmlFor="bookingEmail" className="block text-sm font-medium text-[var(--ink)]">
                    Email address <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <input
                    id="bookingEmail"
                    type="email"
                    autoComplete="email"
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    onBlur={() => touch("email")}
                    aria-invalid={!!errors.email}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${errors.email ? "border-red-400 bg-red-50/40" : "border-[var(--line)]"}`}
                    placeholder="you@example.com"
                />
                {errors.email && <p className="text-xs text-red-600">{errors.email}</p>}
            </div>

            {/* Reason */}
            <div className="space-y-1.5">
                <label htmlFor="reason" className="block text-sm font-medium text-[var(--ink)]">
                    Reason for visit <span className="text-red-500" aria-hidden="true">*</span>
                </label>
                <textarea
                    id="reason"
                    rows={3}
                    value={form.reason}
                    onChange={(e) => setForm((f) => ({ ...f, reason: e.target.value }))}
                    onBlur={() => touch("reason")}
                    aria-invalid={!!errors.reason}
                    className={`w-full resize-none rounded-lg border px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${errors.reason ? "border-red-400 bg-red-50/40" : "border-[var(--line)]"}`}
                    placeholder="Briefly describe your symptoms or reason for the visit…"
                />
                {errors.reason && <p className="text-xs text-red-600">{errors.reason}</p>}
            </div>

            <button
                type="submit"
                className="w-full rounded-lg bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-deep)]"
            >
                Review Appointment
            </button>
        </form>
    );
}
