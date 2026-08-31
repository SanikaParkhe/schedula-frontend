import type { DoctorAppointment } from "@/types/appointment";

interface DashboardData {
    summary: {
        pending: number;
        confirmed: number;
        upcomingTotal: number;
        availableToday: number;
        bookedToday: number;
        today: string;
    };
    upcomingAppointments: DoctorAppointment[];
}

export async function getDashboard(doctorId: string): Promise<DashboardData> {
    const res = await fetch(`/api/doctor/dashboard?doctorId=${doctorId}`);
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not load dashboard.");
    return body.data as DashboardData;
}

export async function getDoctorAppointments(doctorId: string): Promise<DoctorAppointment[]> {
    const res = await fetch(`/api/doctor/appointments?doctorId=${doctorId}`);
    const body = await res.json();
    if (!res.ok) throw new Error(body.error ?? "Could not load appointments.");
    return body.data as DoctorAppointment[];
}
