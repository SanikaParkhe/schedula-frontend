import { findDoctorByCredentials } from "@/lib/mock-data/doctor-users";
import type { DoctorLoginCredentials, DoctorAuthResponse } from "@/types/doctor-auth";

export async function POST(request: Request): Promise<Response> {
    try {
        const body: DoctorLoginCredentials = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return Response.json(
                { error: "Email and password are required." },
                { status: 400 }
            );
        }

        const doctor = findDoctorByCredentials(email.trim().toLowerCase(), password);
        if (!doctor) {
            return Response.json(
                { error: "Invalid email or password." },
                { status: 401 }
            );
        }

        const response: DoctorAuthResponse = {
            doctor,
            token: `mock-doctor-token-${doctor.id}-${Date.now()}`,
        };

        return Response.json({ data: response }, { status: 200 });
    } catch {
        return Response.json({ error: "Bad request." }, { status: 400 });
    }
}
