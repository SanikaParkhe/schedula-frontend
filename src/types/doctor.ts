export type Specialty =
    | "General Medicine"
    | "Dermatology"
    | "Cardiology"
    | "Pediatrics"
    | "Orthopedics";

export type Gender = "male" | "female" | "other" | "prefer_not_to_say";

export interface Doctor {
    id: string;
    name: string;
    specialty: Specialty;
    hospital: string;
    location: string;
    experience: number; // years
    rating: number; // 1-5
    reviewCount: number;
    avatarInitials: string;
    bio: string;
    languages: string[];
    consultationFee: number; // INR
    nextAvailable: string | null; // ISO date string or null
    // Extended fields (optional for backward-compat with seed data)
    qualification?: string;
    licenseNumber?: string;
    phone?: string;
    email?: string;
    address?: string;
    gender?: Gender;
    dob?: string; // YYYY-MM-DD
    createdAt?: string; // ISO timestamp
}
