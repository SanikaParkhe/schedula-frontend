import type { BookingConfirmation, BookingForm } from "@/types/booking";

export async function createBooking(form: BookingForm): Promise<BookingConfirmation> {
    const response = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
    });

    const body = await response.json();
    if (!response.ok) {
        throw new Error(body.error ?? "Booking failed. Please try again.");
    }

    return body.data as BookingConfirmation;
}

export async function getBookingById(id: string): Promise<BookingConfirmation> {
    const response = await fetch(`/api/bookings?id=${encodeURIComponent(id)}`);
    const body = await response.json();
    if (!response.ok) {
        throw new Error(body.error ?? "Booking not found.");
    }
    return body.data as BookingConfirmation;
}
