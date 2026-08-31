import { registerDoctor } from "@/lib/mock-data/doctor-users";
import type { DoctorRegistrationForm } from "@/types/doctor-auth";

export async function POST(request: Request): Promise<Response> {
    try {
        const body: DoctorRegistrationForm = await request.json();
        const {
            name, email, password, confirmPassword,
            specialty, qualification, experience, hospital, location, bio,
            consultationFee, languages, phone,
            licenseNumber, address, gender, dob,
        } = body;

        // Required field validation
        if (!name || !email || !password || !specialty || !qualification ||
            !hospital || !location || !bio || !phone || !languages) {
            return Response.json(
                { error: "All required fields must be filled in." },
                { status: 400 }
            );
        }

        if (password !== confirmPassword) {
            return Response.json(
                { error: "Passwords do not match." },
                { status: 400 }
            );
        }

        if (password.length < 8) {
            return Response.json(
                { error: "Password must be at least 8 characters." },
                { status: 400 }
            );
        }

        const langArray = typeof languages === "string"
            ? languages.split(",").map((l) => l.trim()).filter(Boolean)
            : languages;

        const doctor = registerDoctor({
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
            specialty,
            qualification: qualification.trim(),
            experience: Number(experience) || 0,
            licenseNumber: licenseNumber?.trim(),
            hospital: hospital.trim(),
            location: location.trim(),
            bio: bio.trim(),
            consultationFee: Number(consultationFee) || 0,
            languages: langArray,
            phone: phone.trim(),
            address: address?.trim(),
            gender,
            dob,
            avatarInitials: name.trim().split(" ").map((w) => w[0]).join("").slice(0, 2).toUpperCase(),
        });

        return Response.json({ data: doctor }, { status: 201 });
    } catch (err) {
        if (err instanceof Error) {
            return Response.json({ error: err.message }, { status: 409 });
        }
        return Response.json({ error: "Bad request." }, { status: 400 });
    }
}
