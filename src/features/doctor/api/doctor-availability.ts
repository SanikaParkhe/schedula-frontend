import type { BookableSlot, AvailabilityRule } from "@/types/availability";

export async function getDoctorSlots(
    doctorId: string,
    filters?: { status?: BookableSlot["status"]; date?: string }
): Promise<BookableSlot[]> {
    const params = new URLSearchParams({ mode: "doctor" });
    if (filters?.status) params.set("status", filters.status);
    if (filters?.date) params.set("dateFrom", filters.date);
    const res = await fetch(`/api/doctors/${doctorId}/availability?${params}`);
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not load slots.");
    return body.data as BookableSlot[];
}

export async function createAvailabilityRule(
    doctorId: string,
    rule: AvailabilityRule
): Promise<BookableSlot[]> {
    const res = await fetch(`/api/doctors/${doctorId}/availability`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rule),
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not create availability.");
    return body.data as BookableSlot[];
}

export async function deleteSlot(doctorId: string, slotId: string): Promise<void> {
    const res = await fetch(`/api/doctors/${doctorId}/availability/${slotId}`, {
        method: "DELETE",
    });
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not delete slot.");
}
