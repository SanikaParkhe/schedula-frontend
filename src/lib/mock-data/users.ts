import type { User } from "@/types/auth";

interface MockUser extends User {
    password: string;
}

export const users: MockUser[] = [
    {
        id: "usr-001",
        name: "Sanika Parkhe",
        email: "sanika@schedula.com",
        role: "patient",
        password: "password123",
    },
    {
        id: "usr-002",
        name: "Test Patient",
        email: "test@schedula.com",
        role: "patient",
        password: "password123",
    },
];

export function findUserByCredentials(
    email: string,
    password: string
): User | null {
    const match = users.find(
        (u) => u.email === email && u.password === password
    );
    if (!match) return null;
    const { password: _pwd, ...user } = match;
    void _pwd;
    return user;
}
