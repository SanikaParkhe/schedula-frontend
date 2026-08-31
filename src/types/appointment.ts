export type AppointmentStatus = "confirmed" | "pending" | "cancelled";

export type Appointment = {
    id: string;
    patient: { name: string; initials: string; age: number };
    clinician: string;
    specialty: string;
    startsAt: string;
    durationMinutes: number;
    status: AppointmentStatus;
    reason: string;
    room: string;
};

// Doctor-portal view of a patient booking
export interface DoctorAppointment {
    id: string;           // booking ID e.g. "BK-10042"
    patientName: string;
    patientEmail: string;
    patientPhone: string;
    doctorId: string;
    doctorName: string;
    date: string;         // YYYY-MM-DD
    time: string;         // e.g. "09:00 AM"
    reason: string;
    status: AppointmentStatus;
    bookedAt: string;     // ISO timestamp
    hospital: string;
    location: string;
    specialty: string;
    phone?: string;
}