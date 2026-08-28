"use client";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { loginUser } from "@/features/auth/api/auth";
import { Spinner } from "@/components/ui/Spinner";

type Status = "idle" | "loading" | "error";

function validateEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function LoginForm() {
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
            const { user, token } = await loginUser({ email: email.trim().toLowerCase(), password });
            sessionStorage.setItem("schedula_token", token);
            sessionStorage.setItem("schedula_user", JSON.stringify(user));
            router.push("/doctors");
        } catch (err) {
            setError(err instanceof Error ? err.message : "Invalid email or password.");
            setStatus("error");
        }
    }

    return (
        <form onSubmit={handleSubmit} noValidate className="space-y-5">
            {/* Error banner */}
            {status === "error" && error && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                    <svg className="mt-0.5 shrink-0" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                        <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5" />
                        <path d="M8 5v3" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                        <circle cx="8" cy="11" r="0.75" fill="currentColor" />
                    </svg>
                    {error}
                </div>
            )}

            {/* Email */}
            <div className="space-y-1.5">
                <label htmlFor="email" className="block text-sm font-medium text-[var(--ink)]">
                    Email address
                </label>
                <input
                    id="email"
                    type="email"
                    autoComplete="email"
                    inputMode="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, email: true }))}
                    aria-invalid={!!emailError}
                    aria-describedby={emailError ? "email-error" : undefined}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${emailError ? "border-red-400 bg-red-50/40" : "border-[var(--line)] bg-white"
                        }`}
                    placeholder="you@example.com"
                />
                {emailError && (
                    <p id="email-error" className="text-xs text-red-600">
                        {emailError}
                    </p>
                )}
            </div>

            {/* Password */}
            <div className="space-y-1.5">
                <label htmlFor="password" className="block text-sm font-medium text-[var(--ink)]">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onBlur={() => setTouched((t) => ({ ...t, password: true }))}
                    aria-invalid={!!passwordError}
                    aria-describedby={passwordError ? "password-error" : undefined}
                    className={`w-full rounded-lg border px-3.5 py-2.5 text-sm text-[var(--ink)] placeholder:text-[var(--muted)] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] ${passwordError ? "border-red-400 bg-red-50/40" : "border-[var(--line)] bg-white"
                        }`}
                    placeholder="••••••••"
                />
                {passwordError && (
                    <p id="password-error" className="text-xs text-red-600">
                        {passwordError}
                    </p>
                )}
            </div>

            {/* Submit */}
            <button
                type="submit"
                disabled={status === "loading"}
                className="flex w-full items-center justify-center gap-2 rounded-lg bg-[var(--brand)] px-4 py-3 text-sm font-semibold text-white hover:bg-[var(--brand-deep)] disabled:cursor-not-allowed disabled:opacity-60"
            >
                {status === "loading" ? (
                    <>
                        <Spinner size="sm" label="Signing in…" />
                        Signing in…
                    </>
                ) : (
                    "Sign in"
                )}
            </button>

            <p className="text-center text-xs text-[var(--muted)]">
                Demo credentials: <span className="font-medium text-[var(--ink)]">test@schedula.com</span> / <span className="font-medium text-[var(--ink)]">password123</span>
            </p>
        </form>
    );
}
