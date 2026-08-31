import type { DoctorUser } from "@/types/doctor-auth";
import type { Specialty } from "@/types/doctor";
import type { Doctor } from "@/types/doctor";
import { doctors as seedDoctors } from "./doctors";

interface MockDoctorUser extends DoctorUser {
    password: string;
}

// Pre-seed all 8 existing doctors as doctor accounts
function buildInitialDoctors(): MockDoctorUser[] {
    const passwords: Record<string, string> = {
        "doc-001": "password123",
        "doc-002": "password123",
        "doc-003": "password123",
        "doc-004": "password123",
        "doc-005": "password123",
        "doc-006": "password123",
        "doc-007": "password123",
        "doc-008": "password123",
    };

    const emails: Record<string, string> = {
        "doc-001": "anika.rao@schedula.com",
        "doc-002": "martin.cole@schedula.com",
        "doc-003": "priya.mehta@schedula.com",
        "doc-004": "samuel.okafor@schedula.com",
        "doc-005": "kavya.iyer@schedula.com",
        "doc-006": "rahul.desai@schedula.com",
        "doc-007": "lena.fischer@schedula.com",
        "doc-008": "arjun.nair@schedula.com",
    };

    const phones: Record<string, string> = {
        "doc-001": "+91 98200 11001",
        "doc-002": "+91 98200 22002",
        "doc-003": "+91 98200 33003",
        "doc-004": "+91 98200 44004",
        "doc-005": "+91 98200 55005",
        "doc-006": "+91 98200 66006",
        "doc-007": "+91 98200 77007",
        "doc-008": "+91 98200 88008",
    };

    return seedDoctors.map((d: Doctor): MockDoctorUser => ({
        id: d.id,
        name: d.name,
        email: emails[d.id] ?? `${d.id}@schedula.com`,
        specialty: d.specialty,
        hospital: d.hospital,
        location: d.location,
        avatarInitials: d.avatarInitials,
        experience: d.experience,
        bio: d.bio,
        consultationFee: d.consultationFee,
        languages: d.languages,
        phone: phones[d.id],
        qualification: "MBBS, MD",
        createdAt: "2026-01-01T00:00:00.000Z",
        password: passwords[d.id] ?? "password123",
    }));
}

const store: MockDoctorUser[] = buildInitialDoctors();
let doctorCounter = 100;

export function findDoctorByCredentials(email: string, password: string): DoctorUser | null {
    const match = store.find(
        (d) => d.email.toLowerCase() === email.toLowerCase() && d.password === password
    );
    if (!match) return null;
    const { password: _pwd, ...doctor } = match;
    void _pwd;
    return doctor;
}

export function findDoctorById(id: string): DoctorUser | null {
    const match = store.find((d) => d.id === id);
    if (!match) return null;
    const { password: _pwd, ...doctor } = match;
    void _pwd;
    return doctor;
}

export function registerDoctor(
    data: Omit<MockDoctorUser, "id" | "createdAt">
): DoctorUser {
    // Check for duplicate email
    if (store.find((d) => d.email.toLowerCase() === data.email.toLowerCase())) {
        throw new Error("An account with this email already exists.");
    }

    const newDoctor: MockDoctorUser = {
        ...data,
        id: `doc-${String(++doctorCounter).padStart(3, "0")}`,
        createdAt: new Date().toISOString(),
    };
    store.push(newDoctor);
    const { password: _pwd, ...doctor } = newDoctor;
    void _pwd;
    return doctor;
}

export function updateDoctor(
    id: string,
    patch: Partial<Omit<MockDoctorUser, "id" | "createdAt" | "password">>
): DoctorUser | null {
    const idx = store.findIndex((d) => d.id === id);
    if (idx === -1) return null;
    Object.assign(store[idx], patch);
    const { password: _pwd, ...doctor } = store[idx];
    void _pwd;
    return doctor;
}

// Returns the specialty as it appears in the Doctor type for filtering
export function getDoctorSpecialty(id: string): Specialty | null {
    return store.find((d) => d.id === id)?.specialty ?? null;
}
