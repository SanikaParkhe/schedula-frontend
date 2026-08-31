"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { loginDoctor } from "@/features/doctor/api/doctor-auth";
import { Spinner } from "@/components/ui/Spinner";

type Status = "idle" | "loading" | "error";

function validateEmail(email: string) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function DoctorLoginForm() {
    const router = useRouter();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [status, setStatus] = useState<Status>("idle");
    const [error, setError] = useState("");
    const [touched, setTouched] = useState({ email: false, password: false });

    const emailError = touched.email && !validateEmail(email) ? "Enter a valid email address." : "";
    const passwordError = touched.password && password.length < 6 ? "Password must be at least 6 characters." : "";

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        setTouched({ email: true, password: true });
        if (!validateEmail(email) || password.length < 6) return;
        setStatus("loading");
        setError("");
        try {
            const { doctor, token } = await loginDoctor({ email: email.trim().toLowerCase(), password });
            sessionStorage.setItem("doctor_token", token);
            sessionStorage.setItem("doctor_user", JSON.stringify(doctor));
            router.push("/doctor/dashboard");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid email or password.");
            setStatus("error");
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {status === "error" && error && (
                <div role="alert" className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
                    <svg className="mt-0.5 shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M8 5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <circle cx="8" cy="11" r="0.75" fill="currentColor" />
                    </svg>
                    {error}
                </div>
            )}

            <div className="space-y-1.5">
                <label htmlFor="dr-email" className="block text-sm font-medium text-[var(--ink)]">Email address</label>
                <input
                    id="dr-email"
                    type="email"
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? "dr-email-error" : undefined}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${emailError ? "border-red-400 bg-red-50/40" : "border-[var(--line)] bg-white"}`}
                    placeholder="doctor@hospital.com"
                />
                {emailError && <p id="dr-email-error" className="text-xs text-red-600">{emailError}</p>}
            </div>

            <div className="space-y-1.5">
                <label htmlFor="dr-password" className="block text-sm font-medium text-[var(--ink)]">Password</label>
                <input
                    id="dr-password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    aria-invalid={!!passwordError}
                    aria-describedby={passwordError ? "dr-password-error" : undefined}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${passwordError ? "border-red-400 bg-red-50/40" : "border-[var(--line)] bg-white"}`}
                    placeholder="••••••••"
                />
                {passwordError && <p id="dr-password-error" className="text-xs text-red-600">{passwordError}</p>}
            </div>

            <button
                type="submit"
                disabled={status === "loading"}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
            >
                {status === "loading" ? (<><Spinner size="sm" label="Signing in…" /> Signing in…</>) : "Sign in to Doctor Portal"}
            </button>

            <p className="text-center text-xs text-[var(--muted)]">
                Demo: <span className="font-medium text-[var(--ink)]">anika.rao@schedula.com</span> / <span className="font-medium text-[var(--ink)]">password123</span>
            </p>

            <p className="text-center text-xs text-[var(--muted)]">
                New to Schedula?{" "}
                <Link href="/doctor/register" className="font-medium text-[var(--brand)] hover:underline">
                    Create a doctor account
                </Link>
            </p>
        </form>
    );
}
