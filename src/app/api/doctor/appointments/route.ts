import { getDoctorAppointments } from "@/lib/mock-data/bookings";

export async function GET(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url);
    const doctorId = searchParams.get("doctorId");

    if (!doctorId) {
        return Response.json(
            { error: "doctorId query parameter is required." },
            { status: 400 }
        );
    }

    const appointments = getDoctorAppointments(doctorId);
    return Response.json({
        data: appointments,
        meta: { total: appointments.length },
    });
}
