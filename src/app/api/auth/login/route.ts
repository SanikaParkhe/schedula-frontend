import { findUserByCredentials } from "@/lib/mock-data/users";
import type { LoginCredentials, AuthResponse } from "@/types/auth";

export async function POST(request: Request): Promise<Response> {
    try {
        const body: LoginCredentials = await request.json();
        const { email, password } = body;

        if (!email || !password) {
            return Response.json(
                { error: "Email and password are required." },
                { status: 400 }
            );
        }

        const user = findUserByCredentials(email.trim().toLowerCase(), password);
        if (!user) {
            return Response.json(
                { error: "Invalid email or password." },
                { status: 401 }
            );
        }

        const response: AuthResponse = {
            user,
            token: `mock-token-${user.id}-${Date.now()}`,
        };

        return Response.json({ data: response }, { status: 200 });
    } catch {
        return Response.json({ error: "Bad request." }, { status: 400 });
    }
}
