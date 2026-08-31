import type { BookingConfirmation } from "@/types/booking";
import type { DoctorAppointment } from "@/types/appointment";
import { markSlotBooked } from "./availability";

// In-memory store — resets on server restart, which is fine for mock auth
const store: BookingConfirmation[] = [];
let counter = 10042;

export function createBooking(
    data: Omit<BookingConfirmation, "id" | "bookedAt">,
    slotId?: string
): BookingConfirmation {
    // Prevent double-booking: if slotId provided, mark as booked or abort
    if (slotId) {
        const acquired = markSlotBooked(slotId);
        if (!acquired) {
            throw new Error("This time slot has already been booked. Please select another slot.");
        }
    }

    const booking: BookingConfirmation = {
        ...data,
        id: `BK-${counter++}`,
        bookedAt: new Date().toISOString(),
    };
    store.push(booking);
    return booking;
}

export function getBookingById(id: string): BookingConfirmation | null {
    return store.find((b) => b.id === id) ?? null;
}

export function getAllBookings(): BookingConfirmation[] {
    return [...store];
}

/** Returns all bookings for a given doctorId as DoctorAppointment objects */
export function getDoctorAppointments(doctorId: string): DoctorAppointment[] {
    return store
        .filter((b) => b.doctorId === doctorId)
        .map((b): DoctorAppointment => ({
            id: b.id,
            patientName: b.patientName,
            patientEmail: b.email,
            patientPhone: b.phone,
            doctorId: b.doctorId,
            doctorName: b.doctorName,
            date: b.date,
            time: b.time,
            reason: b.reason,
            status: "pending",  // default for new bookings
            bookedAt: b.bookedAt,
            hospital: b.hospital,
            location: b.location,
            specialty: b.specialty,
            phone: b.phone,
        }))
        .sort((a, b) => a.date.localeCompare(b.date));
}
