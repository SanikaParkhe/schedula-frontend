import type { BookingConfirmation } from "@/types/booking";

// In-memory store — resets on server restart, which is fine for mock auth
const store: BookingConfirmation[] = [];
let counter = 10042;

export function createBooking(
    data: Omit<BookingConfirmation, "id" | "bookedAt">
): BookingConfirmation {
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
