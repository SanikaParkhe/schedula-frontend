import { doctors } from "@/lib/mock-data/doctors";
import { findDoctorById, updateDoctor } from "@/lib/mock-data/doctor-users";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
    const { id } = await params;

    // Try doctor-users store first (supports registered/updated doctors)
    const doctorUser = findDoctorById(id);
    if (doctorUser) {
        // Merge with seed data for fields like rating/reviewCount
        const seedDoc = doctors.find((d) => d.id === id);
        return Response.json({
            data: {
                rating: seedDoc?.rating ?? 4.5,
                reviewCount: seedDoc?.reviewCount ?? 0,
                nextAvailable: seedDoc?.nextAvailable ?? null,
                ...doctorUser,
            },
        });
    }

    // Fallback to static seed data
    const doctor = doctors.find((d) => d.id === id);
    if (!doctor) {
        return Response.json({ error: "Doctor not found." }, { status: 404 });
    }
    return Response.json({ data: doctor });
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
    try {
        const { id } = await params;
        const body = await request.json();

        const updated = updateDoctor(id, body);
        if (!updated) {
            return Response.json({ error: "Doctor not found." }, { status: 404 });
        }
        return Response.json({ data: updated });
    } catch {
        return Response.json({ error: "Bad request." }, { status: 400 });
    }
}
