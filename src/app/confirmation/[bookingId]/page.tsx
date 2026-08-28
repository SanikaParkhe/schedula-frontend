"use client";
import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import type { BookingConfirmation } from "@/types/booking";
import { getBookingById } from "@/features/booking/api/booking";
import { BookingConfirmationCard } from "@/features/booking/components/BookingConfirmation";
import { Spinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { Navbar } from "@/components/layout/Navbar";

export default function ConfirmationPage() {
    const { bookingId } = useParams<{ bookingId: string }>();
    const [booking, setBooking] = useState<BookingConfirmation | null>(null);
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

    useEffect(() => {
        let active = true;
        async function fetchBooking() {
            if (!bookingId) {
                if (active) setStatus("error");
                return;
            }
            try {
                const b = await getBookingById(bookingId);
                if (active) { setBooking(b); setStatus("ready"); }
            } catch {
                if (active) setStatus("error");
            }
        }
        fetchBooking();
        return () => { active = false; };
    }, [bookingId]);

    return (
        <>
            <Navbar />
            <main className="min-h-screen bg-[var(--canvas)]">
                <div className="mx-auto max-w-2xl px-4 py-8 sm:px-8">
                    {status === "loading" && (
                        <div className="flex items-center justify-center py-24" aria-busy="true">
                            <Spinner size="lg" label="Loading confirmation…" />
                        </div>
                    )}
                    {status === "error" && (
                        <ErrorState
                            heading="Booking not found."
                            message="This booking may have expired or the ID is invalid."
                        />
                    )}
                    {status === "ready" && booking && (
                        <BookingConfirmationCard booking={booking} />
                    )}
                </div>
            </main>
        </>
    );
}
