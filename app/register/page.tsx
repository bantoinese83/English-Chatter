"use client";

import { RegistrationForm } from "@/components/registration-form";

export default function RegisterPage() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-xl px-6 py-12 md:py-20">
        <RegistrationForm embedded={false} />
      </div>
    </div>
  );
}
