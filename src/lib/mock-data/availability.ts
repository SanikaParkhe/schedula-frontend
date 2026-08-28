import type { DayAvailability } from "@/types/availability";

// Helper to build a date string N days from today (removed since unused)
const slots = (
    availablePattern: boolean[]
): DayAvailability["slots"] =>
    [
        "09:00 AM",
        "09:30 AM",
        "10:00 AM",
        "10:30 AM",
        "11:00 AM",
        "11:30 AM",
        "02:00 PM",
        "02:30 PM",
        "03:00 PM",
        "03:30 PM",
        "04:00 PM",
        "04:30 PM",
    ].map((time, i) => ({
        id: `slot-${i}`,
        time,
        available: availablePattern[i] ?? false,
    }));

// availability[doctorId][dateOffset] → DayAvailability
const patterns: Record<string, boolean[][]> = {
    "doc-001": [
        // today
        [false, false, true, true, false, true, true, false, true, true, false, true],
        [true, true, false, true, true, false, true, true, false, true, false, true],
        [true, false, true, false, true, true, false, true, true, false, true, true],
        [], // no availability
        [false, true, true, false, true, false, true, false, true, true, false, true],
        [true, true, true, false, false, true, true, true, false, false, true, true],
        [false, false, false, true, true, true, false, true, false, true, true, false],
    ],
    "doc-002": [
        [true, false, true, true, false, false, true, false, true, false, true, false],
        [false, true, false, true, true, true, false, true, false, true, false, true],
        [], // no availability
        [true, true, false, false, true, true, false, false, true, true, false, false],
        [false, false, true, true, false, false, true, true, false, false, true, true],
        [true, false, false, false, true, false, true, false, false, true, false, true],
        [false, true, true, true, false, false, false, true, true, true, false, false],
    ],
    "doc-003": [
        [],
        [true, false, true, false, true, false, true, false, true, false, true, false],
        [false, true, false, true, false, true, false, true, false, true, false, true],
        [true, true, true, false, false, false, true, true, true, false, false, false],
        [], // no availability
        [false, false, false, true, true, true, false, false, false, true, true, true],
        [true, false, true, false, true, false, false, true, false, true, false, true],
    ],
    "doc-004": [
        [true, true, true, true, false, false, true, true, true, true, false, false],
        [false, false, true, false, true, false, false, false, true, false, true, false],
        [true, false, false, false, false, true, true, false, false, false, false, true],
        [false, true, false, true, false, true, false, true, false, true, false, true],
        [true, false, true, false, true, false, true, false, true, false, true, false],
        [], // no availability
        [false, false, false, false, true, true, true, true, false, false, false, false],
    ],
    "doc-005": [
        [],
        [],
        [true, true, false, false, true, true, false, false, true, true, false, false],
        [false, true, false, true, false, true, false, true, false, true, false, true],
        [true, false, true, false, true, false, true, false, true, false, true, false],
        [false, false, true, true, true, false, false, false, true, true, true, false],
        [true, true, true, true, false, false, false, false, true, true, true, true],
    ],
    "doc-006": [
        [true, true, false, true, true, false, true, true, false, true, true, false],
        [false, false, true, false, false, true, false, false, true, false, false, true],
        [true, false, true, true, false, false, true, false, true, true, false, false],
        [], // no availability
        [false, true, false, false, true, true, false, true, false, false, true, true],
        [true, true, true, false, false, false, true, true, true, false, false, false],
        [false, false, false, true, true, true, false, false, false, true, true, true],
    ],
    "doc-007": [
        [false, true, false, true, false, true, false, true, false, true, false, true],
        [], // no availability
        [true, true, true, false, false, false, true, true, true, false, false, false],
        [false, false, true, true, false, false, true, true, false, false, true, true],
        [true, false, false, true, true, false, false, true, true, false, false, true],
        [false, true, true, false, false, true, true, false, false, true, true, false],
        [true, false, true, false, true, false, true, false, true, false, false, true],
    ],
    "doc-008": [
        [],
        [],
        [],
        [true, false, false, false, true, false, false, false, true, false, false, false],
        [false, true, false, true, false, false, false, true, false, true, false, false],
        [false, false, true, false, false, false, false, false, true, false, false, false],
        [true, false, true, false, false, true, false, true, false, false, true, false],
    ],
};

export function getAvailability(
    doctorId: string,
    date: string
): DayAvailability {
    const patternForDoctor = patterns[doctorId];
    if (!patternForDoctor) return { date, slots: [] };

    const today = new Date("2026-08-28");
    const target = new Date(date);
    const diffMs = target.getTime() - today.getTime();
    const offset = Math.round(diffMs / (1000 * 60 * 60 * 24));

    if (offset < 0 || offset > 6) return { date, slots: [] };

    const pattern = patternForDoctor[offset];
    if (!pattern || pattern.length === 0) return { date, slots: [] };

    return {
        date,
        slots: slots(pattern),
    };
}
