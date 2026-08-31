import type { DoctorAuthResponse, DoctorLoginCredentials, DoctorRegistrationForm } from "@/types/doctor-auth";

export async function loginDoctor(credentials: DoctorLoginCredentials): Promise<DoctorAuthResponse> {
    const res = await fetch("/api/doctors/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Login failed. Please try again.");
    return body.data as DoctorAuthResponse;
}

export async function registerDoctor(form: DoctorRegistrationForm): Promise<void> {
    const res = await fetch("/api/doctors/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Registration failed. Please try again.");
}
