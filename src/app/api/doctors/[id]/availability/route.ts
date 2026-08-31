import { getAvailability, getSlots, createAvailabilityRule } from "@/lib/mock-data/availability";
import type { AvailabilityRule } from "@/types/availability";

export async function GET(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const date = searchParams.get("date");
    const mode = searchParams.get("mode"); // "doctor" = return all BookableSlots

    if (mode === "doctor") {
        // Doctor portal: return all bookable slots for this doctor
        const statusFilter = searchParams.get("status") as BookableSlot["status"] | null;
        const dateFilter = searchParams.get("dateFrom");
        const slots = getSlots(id, {
            date: dateFilter ?? undefined,
            status: statusFilter ?? undefined,
        });
        return Response.json({ data: slots, meta: { total: slots.length } });
    }

    // Patient portal (backward-compatible): requires date param
    if (!date) {
        return Response.json(
            { error: "date query parameter is required (YYYY-MM-DD)." },
            { status: 400 }
        );
    }

    const availability = getAvailability(id, date);
    return Response.json({ data: availability });
}

export async function POST(
    request: Request,
    { params }: { params: Promise<{ id: string }> }
): Promise<Response> {
    try {
        const { id } = await params;
        const body: AvailabilityRule = await request.json();

        if (!body.type) {
            return Response.json(
                { error: "rule.type must be 'one-time' or 'recurring'." },
                { status: 400 }
            );
        }

        // Validation for one-time
        if (body.type === "one-time") {
            if (!body.date || !body.startTime || !body.endTime || !body.slotDuration) {
                return Response.json(
                    { error: "date, startTime, endTime, and slotDuration are required." },
                    { status: 400 }
                );
            }
        }

        // Validation for recurring
        if (body.type === "recurring") {
            if (!body.weekdays?.length || !body.startDate || !body.endDate || !body.startTime || !body.endTime || !body.slotDuration) {
                return Response.json(
                    { error: "weekdays, startDate, endDate, startTime, endTime, and slotDuration are required." },
                    { status: 400 }
                );
            }
            if (body.startDate > body.endDate) {
                return Response.json({ error: "startDate must be before endDate." }, { status: 400 });
            }
        }

        const created = createAvailabilityRule(id, body);
        return Response.json(
            { data: created, meta: { total: created.length } },
            { status: 201 }
        );
    } catch {
        return Response.json({ error: "Bad request." }, { status: 400 });
    }
}

// Type import needed for doctor mode filter
import type { BookableSlot } from "@/types/availability";
