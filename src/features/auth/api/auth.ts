import type { AuthResponse, LoginCredentials } from "@/types/auth";

export async function loginUser(credentials: LoginCredentials): Promise<AuthResponse> {
    const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(credentials),
    });

    const body = await response.json();
    if (!response.ok) {
        throw new Error(body.error ?? "Login failed. Please try again.");
    }

    return body.data as AuthResponse;
}
