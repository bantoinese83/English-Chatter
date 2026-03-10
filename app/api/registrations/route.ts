import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { registrationSchema } from "@/lib/validations/registration";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = registrationSchema.safeParse(body);

    if (!parsed.success) {
      const details: Record<string, string> = {};
      parsed.error.issues.forEach((err) => {
        const path = err.path[0] as string;
        if (path) details[path] = err.message;
      });
      return NextResponse.json(
        { error: "Invalid input", details },
        { status: 400 }
      );
    }

    const supabase = createServiceClient();

    const { data, error } = await supabase
      .from("registrations")
      .insert({
        parent_name: parsed.data.parent_name,
        child_name: parsed.data.child_name,
        child_age: parsed.data.child_age,
        grade: parsed.data.grade,
        email: parsed.data.email,
        phone: parsed.data.phone,
        city: parsed.data.city,
        preferred_contact_method: parsed.data.preferred_contact_method,
      })
      .select("id")
      .single();

    if (error) {
      console.error("Registration error:", error);
      return NextResponse.json(
        { error: "Failed to save registration" },
        { status: 500 }
      );
    }

    return NextResponse.json({ registration_id: data.id });
  } catch (err) {
    console.error("Registration error:", err);
    const message =
      err instanceof Error && err.message.includes("Supabase is not configured")
        ? "Service is not configured yet. Please try again later."
        : "Something went wrong. Please try again.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
