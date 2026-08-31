import { getDoctorAppointments } from "@/lib/mock-data/bookings";
import { getSlots } from "@/lib/mock-data/availability";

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
    const todayISO = new Date().toISOString().split("T")[0];

    const upcoming = appointments.filter((a) => a.date >= todayISO);
    const pending = upcoming.filter((a) => a.status === "pending").length;
    const confirmed = upcoming.filter((a) => a.status === "confirmed").length;
    const upcomingTotal = upcoming.length;

    // Next 5 upcoming appointments
    const upcomingList = upcoming
        .sort((a, b) => a.date.localeCompare(b.date) || a.time.localeCompare(b.time))
        .slice(0, 5);

    // Slot counts for today
    const todaySlots = getSlots(doctorId, { date: todayISO });
    const availableToday = todaySlots.filter((s) => s.status === "available").length;
    const bookedToday = todaySlots.filter((s) => s.status === "booked").length;

    return Response.json({
        data: {
            summary: {
                pending,
                confirmed,
                upcomingTotal,
                availableToday,
                bookedToday,
                today: todayISO,
            },
            upcomingAppointments: upcomingList,
        },
    });
}
