export interface TimeSlot {
    id: string;
    time: string; // e.g. "09:00 AM"
    available: boolean;
}

export interface DayAvailability {
    date: string; // YYYY-MM-DD
    slots: TimeSlot[];
}
