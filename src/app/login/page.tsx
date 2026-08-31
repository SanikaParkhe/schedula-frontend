import type { Metadata } from "next";
import { LoginForm } from "@/features/auth/components/LoginForm";

export const metadata: Metadata = {
    title: "Sign In | Schedula",
    description: "Sign in to your Schedula patient account to book appointments.",
};

export default function LoginPage() {
    return (
        <main className="flex min-h-screen flex-col items-center justify-center bg-[var(--canvas)] px-4 py-12">
            {/* Card */}
            <div className="w-full max-w-sm">
                {/* Logo */}
                <div className="mb-8 flex flex-col items-center">
                    <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand)] font-serif text-2xl text-white shadow-sm">
                        S
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">Schedula</h1>
                    <p className="mt-1 text-sm text-[var(--muted)]">
                        Book appointments with trusted doctors
                    </p>
                </div>

                {/* Form card */}
                <div className="rounded-2xl border border-[var(--line)] bg-white p-7 shadow-sm">
                    <p className="mb-5 text-lg font-semibold text-[var(--ink)]">Welcome back</p>
                    <LoginForm />
                </div>

                {/* Footer */}
                <p className="mt-6 text-center text-xs text-[var(--muted)]">
                    © {new Date().getFullYear()} Schedula Health Technologies
                </p>
            </div>
        </main>
    );
}
