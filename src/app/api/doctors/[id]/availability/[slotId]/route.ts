import { deleteSlot, updateSlot, getSlotById } from "@/lib/mock-data/availability";

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string; slotId: string }> }
): Promise<Response> {
    const { slotId } = await params;
    const slot = getSlotById(slotId);
    if (!slot) {
        return Response.json({ error: "Slot not found." }, { status: 404 });
    }
    return Response.json({ data: slot });
}

export async function PATCH(
    request: Request,
    { params }: { params: Promise<{ id: string; slotId: string }> }
): Promise<Response> {
    try {
        const { slotId } = await params;
        const body = await request.json();
        const updated = updateSlot(slotId, body);
        if (!updated) {
            return Response.json(
                { error: "Slot not found or cannot update a booked slot." },
                { status: 400 }
            );
        }
        return Response.json({ data: updated });
    } catch {
        return Response.json({ error: "Bad request." }, { status: 400 });
    }
}

export async function DELETE(
    _request: Request,
    { params }: { params: Promise<{ id: string; slotId: string }> }
): Promise<Response> {
    const { slotId } = await params;
    const result = deleteSlot(slotId);
    if (!result.ok) {
        return Response.json({ error: result.reason }, { status: 400 });
    }
    return Response.json({ data: { deleted: true } });
}
