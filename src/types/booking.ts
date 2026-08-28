export interface BookingForm {
    doctorId: string;
    date: string; // YYYY-MM-DD
    slotId: string;
    slotTime: string;
    patientName: string;
    phone: string;
    email: string;
    reason: string;
}

export interface BookingConfirmation {
    id: string; // e.g. "BK-10042"
    doctorId: string;
    doctorName: string;
    specialty: string;
    hospital: string;
    location: string;
    date: string; // YYYY-MM-DD
    time: string;
    patientName: string;
    phone: string;
    email: string;
    reason: string;
    bookedAt: string; // ISO timestamp
}
