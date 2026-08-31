import type { Metadata } from "next";
import { DoctorRegisterForm } from "@/features/doctor/components/DoctorRegisterForm";
import Link from "next/link";

export const metadata: Metadata = {
    title: "Create Doctor Account | Schedula",
    description: "Join Schedula as a doctor to manage your availability and connect with patients.",
};

export default function DoctorRegisterPage() {
    return (
        <main className="min-h-screen bg-[var(--canvas)] px-4 py-12">
            <div className="mx-auto w-full max-w-xl">
                {/* Logo */}
                <div className="mb-8 flex flex-col items-center">
                    <div className="mb-3 grid h-12 w-12 place-items-center rounded-2xl bg-[var(--brand)] font-serif text-2xl text-white shadow-sm">
                        S
                    </div>
                    <h1 className="text-2xl font-semibold tracking-tight text-[var(--ink)]">Join Schedula</h1>
                    <p className="mt-1 text-sm text-[var(--muted)]">Create your doctor portal account</p>
                </div>

                {/* Card */}
                <div className="rounded-2xl border border-[var(--line)] bg-white p-7 shadow-sm">
                    <DoctorRegisterForm />
                </div>

                <p className="mt-5 text-center text-xs text-[var(--muted)]">
                    Already registered?{" "}
                    <Link href="/doctor/login" className="font-medium text-[var(--brand)] hover:underline">
                        Sign in here
                    </Link>
                </p>
                <p className="mt-3 text-center text-xs text-[var(--muted)]">
                    © {new Date().getFullYear()} Schedula Health Technologies
                </p>
            </div>
        </main>
    );
}
