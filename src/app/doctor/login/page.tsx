import type { Metadata } from "next";
import { DoctorLoginForm } from "@/features/doctor/components/DoctorLoginForm";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Doctor Sign In | Schedula",
    description: "Sign in to your Schedula doctor portal to manage availability and appointments.",
};

export default function DoctorLoginPage() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--canvas)] px-4 py-12">
            <div className="w-full max-w-sm">
                {/* Logo */}
                <div className="mb-8 flex flex-col items-center">
                    <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand)] font-serif text-2xl text-white shadow-sm">
                        S
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">Schedula</h1>
                    <p className="mt-1 text-sm text-[var(--muted)]">Doctor Portal</p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-[var(--line)] bg-white p-7 shadow-sm">
                    <p className="mb-1 text-lg font-semibold text-[var(--ink)]">Welcome back, Doctor</p>
                    <p className="mb-5 text-sm text-[var(--muted)]">Sign in to manage your schedule and appointments.</p>
                    <DoctorLoginForm />
                </div>

                {/* Patient link */}
                <p className="mt-5 text-center text-xs text-[var(--muted)]">
                    Are you a patient?{" "}
                    <Link href="/login" className="font-medium text-[var(--brand)] hover:underline">
                        Patient sign in
                    </Link>
                </p>
                <p className="mt-3 text-center text-xs text-[var(--muted)]">
                    © {new Date().getFullYear()} Schedula Health Technologies
                </p>
            </div>
        </main>
    );
}
