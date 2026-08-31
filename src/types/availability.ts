// --- Patient-portal types (unchanged) ---
export interface TimeSlot {
    id: string;
    time: string; // e.g. "09:00 AM"
    available: boolean;
}

export interface DayAvailability {
    date: string; // YYYY-MM-DD
    slots: TimeSlot[];
}

// --- Doctor-portal types ---
export type SlotStatus = "available" | "booked" | "past";

export type RecurringWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6; // 0 = Sunday

export interface BookableSlot {
    id: string;
    doctorId: string;
    date: string;       // YYYY-MM-DD
    startTime: string;  // "09:00 AM"
    endTime: string;    // "09:30 AM"
    durationMinutes: number;
    status: SlotStatus;
    ruleId?: string;    // which rule generated this slot (if recurring)
    bookedAppointmentId?: string;
}

export interface OneTimeAvailabilityRule {
    type: "one-time";
    date: string;
    startTime: string;  // "HH:MM" 24h
    endTime: string;    // "HH:MM" 24h
    slotDuration: number; // minutes
}

export interface RecurringAvailabilityRule {
    type: "recurring";
    weekdays: RecurringWeekday[]; // days of week to repeat on
    startTime: string;
    endTime: string;
    slotDuration: number;
    startDate: string; // YYYY-MM-DD
    endDate: string;   // YYYY-MM-DD
}

export type AvailabilityRule = OneTimeAvailabilityRule | RecurringAvailabilityRule;
