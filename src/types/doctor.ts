export type Specialty =
    | "General Medicine"
    | "Dermatology"
    | "Cardiology"
    | "Pediatrics"
    | "Orthopedics";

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
    consultationFee: number; // USD
    nextAvailable: string | null; // ISO date string or null
}
