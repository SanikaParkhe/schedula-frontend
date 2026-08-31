import type { DoctorUser } from "@/types/doctor-auth";

export async function getDoctorProfile(id: string): Promise<DoctorUser> {
    const res = await fetch(`/api/doctors/${id}`);
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not load profile.");
    return body.data as DoctorUser;
}

export async function updateDoctorProfile(
    id: string,
    patch: Partial<DoctorUser>
): Promise<DoctorUser> {
    const res = await fetch(`/api/doctors/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patch),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Failed to save changes.");
    return body.data as DoctorUser;
}
