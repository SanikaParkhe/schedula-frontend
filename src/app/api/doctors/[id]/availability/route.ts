import { getAvailability } from "@/lib/mock-data/availability";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");

    if (!date) {
        return Response.json(
            { error: "date query parameter is required (YYYY-MM-DD)." },
            { status: 400 }
        );
    }

    const availability = getAvailability(id, date);
    return Response.json({ data: availability });
}
