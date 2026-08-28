import { createBooking, getBookingById } from "@/lib/mock-data/bookings";
import { doctors } from "@/lib/mock-data/doctors";
import type { BookingForm } from "@/types/booking";

export async function POST(request: Request): Promise<Response> {
    try {
        const body: BookingForm = await request.json();
        const { doctorId, date, slotId, slotTime, patientName, phone, email, reason } = body;

        if (!doctorId || !date || !slotId || !slotTime || !patientName || !phone || !email || !reason) {
            return Response.json(
                { error: "All booking fields are required." },
                { status: 400 }
            );
        }

        const doctor = doctors.find((d) => d.id === doctorId);
        if (!doctor) {
            return Response.json({ error: "Doctor not found." }, { status: 404 });
        }

        const confirmation = createBooking({
            doctorId: doctor.id,
            doctorName: doctor.name,
            specialty: doctor.specialty,
            hospital: doctor.hospital,
            location: doctor.location,
            date,
            time: slotTime,
            patientName,
            phone,
            email,
            reason,
        });

        return Response.json({ data: confirmation }, { status: 201 });
    } catch {
        return Response.json({ error: "Bad request." }, { status: 400 });
    }
}

export async function GET(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    if (!id) {
        return Response.json({ error: "id query parameter is required." }, { status: 400 });
    }
    const booking = getBookingById(id);
    if (!booking) {
        return Response.json({ error: "Booking not found." }, { status: 404 });
    }
    return Response.json({ data: booking });
}
