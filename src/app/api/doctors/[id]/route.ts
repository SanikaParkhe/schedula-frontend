import { doctors } from "@/lib/mock-data/doctors";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
    const { id } = await params;
    const doctor = doctors.find((d) => d.id === id);
    if (!doctor) {
        return Response.json({ error: "Doctor not found." }, { status: 404 });
    }
    return Response.json({ data: doctor });
}
