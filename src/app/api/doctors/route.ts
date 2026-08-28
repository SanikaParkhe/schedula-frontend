import { doctors } from "@/lib/mock-data/doctors";
import type { Doctor, Specialty } from "@/types/doctor";

export async function GET(request: Request): Promise<Response> {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q")?.toLowerCase().trim();
    const specialty = searchParams.get("specialty")?.trim() as Specialty | null;

    let results: Doctor[] = doctors;

    if (specialty) {
        results = results.filter((d) => d.specialty === specialty);
    }

    if (q) {
        results = results.filter(
            (d) =>
                d.name.toLowerCase().includes(q) ||
                d.specialty.toLowerCase().includes(q) ||
                d.hospital.toLowerCase().includes(q)
        );
    }

    return Response.json({
        data: results,
        meta: { total: results.length },
    });
}
