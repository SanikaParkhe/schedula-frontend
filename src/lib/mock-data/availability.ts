import type { DayAvailability, TimeSlot, BookableSlot, AvailabilityRule, RecurringWeekday } from "@/types/availability";

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

/** Parse "09:30 AM" or "HH:MM" (24h) → total minutes since midnight */
function toMinutes(time: string): number {
    // already in "HH:MM" 24h format
    if (/^\d{1,2}:\d{2}$/.test(time)) {
        const [h, m] = time.split(":").map(Number);
        return h * 60 + m;
    }
    // "09:30 AM" / "02:00 PM"
    const match = time.match(/^(\d{1,2}):(\d{2})\s?(AM|PM)$/i);
    if (!match) return 0;
    let h = parseInt(match[1]);
    const m = parseInt(match[2]);
    const meridiem = match[3].toUpperCase();
    if (meridiem === "PM" && h !== 12) h += 12;
    if (meridiem === "AM" && h === 12) h = 0;
    return h * 60 + m;
}

/** Format total minutes → "09:30 AM" */
function fromMinutes(total: number): string {
    const h = Math.floor(total / 60);
    const m = total % 60;
    const meridiem = h < 12 ? "AM" : "PM";
    const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${String(displayH).padStart(2, "0")}:${String(m).padStart(2, "0")} ${meridiem}`;
}

/** Generate slots between start..end with given duration */
function generateSlots(
    doctorId: string,
    date: string,
    startHHMM: string,
    endHHMM: string,
    durationMin: number,
    ruleId?: string
): BookableSlot[] {
    const startMin = toMinutes(startHHMM);
    const endMin = toMinutes(endHHMM);
    const slots: BookableSlot[] = [];
    for (let t = startMin; t + durationMin <= endMin; t += durationMin) {
        const slotStart = fromMinutes(t);
        const slotEnd = fromMinutes(t + durationMin);
        const id = `slot-${doctorId}-${date}-${t}-${Math.random().toString(36).slice(2, 6)}`;
        slots.push({
            id,
            doctorId,
            date,
            startTime: slotStart,
            endTime: slotEnd,
            durationMinutes: durationMin,
            status: "available",
            ruleId,
        });
    }
    return slots;
}

/** Expand a date range by weekdays into individual YYYY-MM-DD strings */
function expandRecurringDates(
    startDate: string,
    endDate: string,
    weekdays: RecurringWeekday[]
): string[] {
    const dates: string[] = [];
    const cur = new Date(startDate + "T00:00:00Z");
    const end = new Date(endDate + "T00:00:00Z");
    while (cur <= end) {
        const dow = cur.getUTCDay() as RecurringWeekday;
        if (weekdays.includes(dow)) {
            dates.push(cur.toISOString().split("T")[0]);
        }
        cur.setUTCDate(cur.getUTCDate() + 1);
    }
    return dates;
}

let slotIdCounter = 0;
function nextSlotId(doctorId: string, date: string, t: number): string {
    return `slot-${doctorId}-${date}-${t}-${String(++slotIdCounter).padStart(4, "0")}`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Seed data — replicate the original offset-based patterns as real BookableSlot records
// All seeded relative to a base-date of 2026-08-28 for seven-day window
// ─────────────────────────────────────────────────────────────────────────────

const TIMES_24H = [
    "09:00", "09:30", "10:00", "10:30", "11:00", "11:30",
    "14:00", "14:30", "15:00", "15:30", "16:00", "16:30",
];
const DURATION = 30;

const BASE_DATE = "2026-08-28";

const patterns: Record<string, boolean[][]> = {
    "doc-001": [
        [false, false, true, true, false, true, true, false, true, true, false, true],
        [true, true, false, true, true, false, true, true, false, true, false, true],
        [true, false, true, false, true, true, false, true, true, false, true, true],
        [],
        [false, true, true, false, true, false, true, false, true, true, false, true],
        [true, true, true, false, false, true, true, true, false, false, true, true],
        [false, false, false, true, true, true, false, true, false, true, true, false],
    ],
    "doc-002": [
        [true, false, true, true, false, false, true, false, true, false, true, false],
        [false, true, false, true, true, true, false, true, false, true, false, true],
        [],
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
        [],
        [false, false, false, true, true, true, false, false, false, true, true, true],
        [true, false, true, false, true, false, false, true, false, true, false, true],
    ],
    "doc-004": [
        [true, true, true, true, false, false, true, true, true, true, false, false],
        [false, false, true, false, true, false, false, false, true, false, true, false],
        [true, false, false, false, false, true, true, false, false, false, false, true],
        [false, true, false, true, false, true, false, true, false, true, false, true],
        [true, false, true, false, true, false, true, false, true, false, true, false],
        [],
        [false, false, false, false, true, true, true, true, false, false, false, false],
    ],
    "doc-005": [
        [], [],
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
        [],
        [false, true, false, false, true, true, false, true, false, false, true, true],
        [true, true, true, false, false, false, true, true, true, false, false, false],
        [false, false, false, true, true, true, false, false, false, true, true, true],
    ],
    "doc-007": [
        [false, true, false, true, false, true, false, true, false, true, false, true],
        [],
        [true, true, true, false, false, false, true, true, true, false, false, false],
        [false, false, true, true, false, false, true, true, false, false, true, true],
        [true, false, false, true, true, false, false, true, true, false, false, true],
        [false, true, true, false, false, true, true, false, false, true, true, false],
        [true, false, true, false, true, false, true, false, true, false, false, true],
    ],
    "doc-008": [
        [], [], [],
        [true, false, false, false, true, false, false, false, true, false, false, false],
        [false, true, false, true, false, false, false, true, false, true, false, false],
        [false, false, true, false, false, false, false, false, true, false, false, false],
        [true, false, true, false, false, true, false, true, false, false, true, false],
    ],
};

function seedSlots(): BookableSlot[] {
    const allSlots: BookableSlot[] = [];
    const base = new Date(BASE_DATE + "T00:00:00Z");
    const today = new Date();

    for (const [doctorId, dailyPatterns] of Object.entries(patterns)) {
        dailyPatterns.forEach((pattern, offset) => {
            if (!pattern || pattern.length === 0) return;
            const d = new Date(base);
            d.setUTCDate(base.getUTCDate() + offset);
            const dateStr = d.toISOString().split("T")[0];

            TIMES_24H.forEach((time24, i) => {
                if (!pattern[i]) return;
                const startMin = toMinutes(time24);
                const endMin = startMin + DURATION;
                const slotStart = fromMinutes(startMin);
                const slotEnd = fromMinutes(endMin);
                const id = nextSlotId(doctorId, dateStr, startMin);
                const isPast = d < today;
                allSlots.push({
                    id,
                    doctorId,
                    date: dateStr,
                    startTime: slotStart,
                    endTime: slotEnd,
                    durationMinutes: DURATION,
                    status: isPast ? "past" : "available",
                });
            });
        });
    }
    return allSlots;
}

// ─────────────────────────────────────────────────────────────────────────────
// In-memory store
// ─────────────────────────────────────────────────────────────────────────────

const store: BookableSlot[] = seedSlots();

// ─────────────────────────────────────────────────────────────────────────────
// Public API — patient portal (backward-compatible)
// ─────────────────────────────────────────────────────────────────────────────

export function getAvailability(doctorId: string, date: string): DayAvailability {
    const now = new Date();
    const daySlots = store
        .filter((s) => s.doctorId === doctorId && s.date === date)
        .map((s): TimeSlot => ({
            id: s.id,
            time: s.startTime,
            available: s.status === "available" && new Date(s.date + "T00:00:00") >= new Date(now.toISOString().split("T")[0]),
        }))
        .sort((a, b) => toMinutes(a.time) - toMinutes(b.time));

    return { date, slots: daySlots };
}

// ─────────────────────────────────────────────────────────────────────────────
// Public API — doctor portal
// ─────────────────────────────────────────────────────────────────────────────

export function getSlots(
    doctorId: string,
    filter?: { date?: string; status?: BookableSlot["status"] }
): BookableSlot[] {
    return store
        .filter((s) => {
            if (s.doctorId !== doctorId) return false;
            if (filter?.date && s.date !== filter.date) return false;
            if (filter?.status && s.status !== filter.status) return false;
            return true;
        })
        .sort((a, b) => a.date.localeCompare(b.date) || toMinutes(a.startTime) - toMinutes(b.startTime));
}

let ruleIdCounter = 0;

export function createAvailabilityRule(
    doctorId: string,
    rule: AvailabilityRule
): BookableSlot[] {
    const ruleId = `rule-${doctorId}-${++ruleIdCounter}`;
    let newSlots: BookableSlot[] = [];

    if (rule.type === "one-time") {
        newSlots = generateSlots(doctorId, rule.date, rule.startTime, rule.endTime, rule.slotDuration, ruleId);
    } else {
        const dates = expandRecurringDates(rule.startDate, rule.endDate, rule.weekdays);
        for (const date of dates) {
            newSlots.push(...generateSlots(doctorId, date, rule.startTime, rule.endTime, rule.slotDuration, ruleId));
        }
    }

    // Deduplicate: skip any slot where doctorId+date+startTime already exists
    const existing = new Set(store.filter((s) => s.doctorId === doctorId).map((s) => `${s.date}-${s.startTime}`));
    const deduplicated = newSlots.filter((s) => !existing.has(`${s.date}-${s.startTime}`));

    store.push(...deduplicated);
    return deduplicated;
}

export function markSlotBooked(slotId: string, appointmentId?: string): boolean {
    const slot = store.find((s) => s.id === slotId);
    if (!slot) return false;
    if (slot.status === "booked") return false; // already booked = prevent double-booking
    slot.status = "booked";
    if (appointmentId) slot.bookedAppointmentId = appointmentId;
    return true;
}

export function deleteSlot(slotId: string): { ok: boolean; reason?: string } {
    const idx = store.findIndex((s) => s.id === slotId);
    if (idx === -1) return { ok: false, reason: "Slot not found." };
    if (store[idx].status === "booked") return { ok: false, reason: "Cannot delete a booked slot." };
    store.splice(idx, 1);
    return { ok: true };
}

export function updateSlot(slotId: string, patch: Partial<Pick<BookableSlot, "startTime" | "endTime" | "durationMinutes">>): BookableSlot | null {
    const slot = store.find((s) => s.id === slotId);
    if (!slot || slot.status === "booked") return null;
    Object.assign(slot, patch);
    return slot;
}

export function getSlotById(slotId: string): BookableSlot | null {
    return store.find((s) => s.id === slotId) ?? null;
}

// Preview (no side effects) — returns what would be created by a rule
export function previewRule(doctorId: string, rule: AvailabilityRule): BookableSlot[] {
    const tempRuleId = "preview";
    if (rule.type === "one-time") {
        return generateSlots(doctorId, rule.date, rule.startTime, rule.endTime, rule.slotDuration, tempRuleId);
    }
    const dates = expandRecurringDates(rule.startDate, rule.endDate, rule.weekdays);
    const result: BookableSlot[] = [];
    for (const date of dates) {
        result.push(...generateSlots(doctorId, date, rule.startTime, rule.endTime, rule.slotDuration, tempRuleId));
    }
    return result;
}
