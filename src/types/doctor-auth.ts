import type { Specialty, Gender } from "./doctor";

export interface DoctorUser {
    id: string;
    name: string;
    email: string;
    specialty: Specialty;
    hospital: string;
    location: string;
    avatarInitials: string;
    qualification?: string;
    licenseNumber?: string;
    phone?: string;
    address?: string;
    gender?: Gender;
    dob?: string;
    experience: number;
    bio: string;
    consultationFee: number;
    languages: string[];
    createdAt: string;
}

export interface DoctorLoginCredentials {
    email: string;
    password: string;
}

export interface DoctorAuthResponse {
    doctor: DoctorUser;
    token: string;
}

export interface DoctorRegistrationForm {
    // Personal
    name: string;
    gender?: Gender;
    dob?: string;
    // Professional
    specialty: Specialty;
    qualification: string;
    experience: number;
    licenseNumber?: string;
    hospital: string;
    location: string;
    bio: string;
    consultationFee: number;
    languages: string;
    // Contact
    phone: string;
    email: string;
    address?: string;
    // Account
    password: string;
    confirmPassword: string;
}
