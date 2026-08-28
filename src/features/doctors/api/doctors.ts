import type { Doctor, Specialty } from "@/types/doctor";
import type { DayAvailability } from "@/types/availability";

export async function getDoctors(filters?: {
    specialty?: Specialty;
    q?: string;
}): Promise<Doctor[]> {
    const params = new URLSearchParams();
    if (filters?.specialty) params.set("specialty", filters.specialty);
    if (filters?.q) params.set("q", filters.q);

    const url = `/api/doctors${params.toString() ? `?${params}` : ""}`;
    const response = await fetch(url);
    if (!response.ok) throw new Error("Unable to load doctors. Please try again.");
    const body: { data: Doctor[] } = await response.json();
    return body.data;
}

export async function getDoctorById(id: string): Promise<Doctor> {
    const response = await fetch(`/api/doctors/${id}`);
    if (!response.ok) throw new Error("Doctor not found.");
    const body: { data: Doctor } = await response.json();
    return body.data;
}

export async function getDoctorAvailability(
    doctorId: string,
    date: string
): Promise<DayAvailability> {
    const response = await fetch(`/api/doctors/${doctorId}/availability?date=${date}`);
    if (!response.ok) throw new Error("Unable to load availability. Please try again.");
    const body: { data: DayAvailability } = await response.json();
    return body.data;
}
