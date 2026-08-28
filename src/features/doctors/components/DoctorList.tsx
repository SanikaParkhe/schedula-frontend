"use client";
import React from "react";
import type { Doctor } from "@/types/doctor";
import { DoctorCard } from "./DoctorCard";

interface DoctorListProps {
    doctors: Doctor[];
}

export function DoctorList({ doctors }: DoctorListProps) {
    return (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {doctors.map((doctor) => (
                <DoctorCard key={doctor.id} doctor={doctor} />
            ))}
        </div>
    );
}
