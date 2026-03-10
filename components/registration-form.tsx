"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { ArrowLeft, Loader2 } from "lucide-react";
import {
  registrationSchema,
  type RegistrationInput,
} from "@/lib/validations/registration";

export interface RegistrationFormProps {
  /** When true, form is embedded on landing (no back link, compact heading). */
  embedded?: boolean;
}

export function RegistrationForm({ embedded = false }: RegistrationFormProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFieldErrors({});

    const formData = new FormData(e.currentTarget);
    const data: RegistrationInput = {
      parent_name: formData.get("parent_name") as string,
      child_name: formData.get("child_name") as string,
      child_age: Number(formData.get("child_age")),
      grade: formData.get("grade") as string,
      email: formData.get("email") as string,
      phone: formData.get("phone") as string,
      city: formData.get("city") as string,
      preferred_contact_method: formData.get(
        "preferred_contact_method"
      ) as "email" | "phone" | "both",
    };

    const parsed = registrationSchema.safeParse(data);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((err) => {
        const path = err.path[0] as string;
        if (path) errors[path] = err.message;
      });
      setFieldErrors(errors);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/registrations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });

      const json = await res.json();

      if (!res.ok) {
        setError(json.error || "Registration failed");
        return;
      }

      router.push(`/record/${json.registration_id}`);
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={embedded ? "" : "mt-10 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-8 md:p-10"}>
      {!embedded && (
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm text-zinc-400 transition-colors hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to home
        </Link>
      )}
      <div className={embedded ? "" : "mt-10"}>
        <h1
          className={
            embedded
              ? "font-display text-2xl font-semibold text-white md:text-3xl"
              : "font-display text-2xl font-semibold text-white md:text-3xl"
          }
        >
          {embedded ? "Register for the Seminar" : "Register Your Child"}
        </h1>
        <p className="mt-2 text-zinc-400">
          {embedded
            ? "Fill in the form below to secure your spot. You’ll then go to the recording step."
            : "Complete the form below to register for the English Chatter speaking assessment."}
        </p>

        <form onSubmit={handleSubmit} className="mt-10 space-y-6">
          {error && (
            <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="parent_name">Parent name</Label>
            <Input
              id="parent_name"
              name="parent_name"
              placeholder="Your full name"
              required
              className={fieldErrors.parent_name ? "border-red-500/50" : ""}
            />
            {fieldErrors.parent_name && (
              <p className="text-sm text-red-400">{fieldErrors.parent_name}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="child_name">Child name</Label>
            <Input
              id="child_name"
              name="child_name"
              placeholder="Child's full name"
              required
              className={fieldErrors.child_name ? "border-red-500/50" : ""}
            />
            {fieldErrors.child_name && (
              <p className="text-sm text-red-400">{fieldErrors.child_name}</p>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="child_age">Child age (5–8)</Label>
              <Input
                id="child_age"
                name="child_age"
                type="number"
                min={5}
                max={8}
                placeholder="6"
                required
                className={fieldErrors.child_age ? "border-red-500/50" : ""}
              />
              {fieldErrors.child_age && (
                <p className="text-sm text-red-400">{fieldErrors.child_age}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="grade">Grade</Label>
              <Input
                id="grade"
                name="grade"
                placeholder="K, 1, 2, etc."
                required
                className={fieldErrors.grade ? "border-red-500/50" : ""}
              />
              {fieldErrors.grade && (
                <p className="text-sm text-red-400">{fieldErrors.grade}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="you@example.com"
              required
              className={fieldErrors.email ? "border-red-500/50" : ""}
            />
            {fieldErrors.email && (
              <p className="text-sm text-red-400">{fieldErrors.email}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input
              id="phone"
              name="phone"
              type="tel"
              placeholder="+1 234 567 8900"
              required
              className={fieldErrors.phone ? "border-red-500/50" : ""}
            />
            {fieldErrors.phone && (
              <p className="text-sm text-red-400">{fieldErrors.phone}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="city">City</Label>
            <Input
              id="city"
              name="city"
              placeholder="Your city"
              required
              className={fieldErrors.city ? "border-red-500/50" : ""}
            />
            {fieldErrors.city && (
              <p className="text-sm text-red-400">{fieldErrors.city}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="preferred_contact_method">
              Preferred contact method
            </Label>
            <Select
              id="preferred_contact_method"
              name="preferred_contact_method"
              required
              className={
                fieldErrors.preferred_contact_method ? "border-red-500/50" : ""
              }
            >
              <option value="">Select...</option>
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="both">Both</option>
            </Select>
            {fieldErrors.preferred_contact_method && (
              <p className="text-sm text-red-400">
                {fieldErrors.preferred_contact_method}
              </p>
            )}
          </div>

          <Button
            type="submit"
            size="lg"
            className="w-full gap-2 bg-emerald-500 text-emerald-950 hover:bg-emerald-400"
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Registering...
              </>
            ) : (
              "Register & Continue to Recording"
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
