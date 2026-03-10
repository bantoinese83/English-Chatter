import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (adminPassword && authHeader !== `Bearer ${adminPassword}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createServiceClient();

  const { data: registrations, error } = await supabase
    .from("registrations")
    .select(
      `
      id,
      parent_name,
      child_name,
      child_age,
      grade,
      email,
      phone,
      city,
      preferred_contact_method,
      created_at
    `
    )
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const registrationIds = (registrations ?? []).map((r) => r.id);

  const { data: recordings } = await supabase
    .from("recordings")
    .select("id, registration_id")
    .in("registration_id", registrationIds);

  const recordingIds = (recordings ?? []).map((r) => r.id);
  const { data: assessments } = await supabase
    .from("assessments")
    .select("recording_id")
    .in("recording_id", recordingIds);

  const recordingCountByReg = (recordings ?? []).reduce<Record<string, number>>(
    (acc, r) => {
      acc[r.registration_id] = (acc[r.registration_id] ?? 0) + 1;
      return acc;
    },
    {}
  );

  const recordingIdsWithReport = new Set(
    (assessments ?? []).map((a) => a.recording_id)
  );
  const regIdsWithReport = new Set(
    (recordings ?? [])
      .filter((r) => recordingIdsWithReport.has(r.id))
      .map((r) => r.registration_id)
  );

  const rows = (registrations ?? []).map((r) => ({
    id: r.id,
    parent_name: r.parent_name,
    student_name: r.child_name,
    age: r.child_age,
    grade: r.grade,
    email: r.email,
    recording_status:
      (recordingCountByReg[r.id] ?? 0) >= 3 ? "complete" : "pending",
    report_status: regIdsWithReport.has(r.id) ? "available" : "pending",
    enrollment_status: "enrolled",
    created_at: r.created_at,
  }));

  return NextResponse.json(rows);
}
