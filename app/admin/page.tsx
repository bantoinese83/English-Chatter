"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2 } from "lucide-react";

interface AdminRow {
  id: string;
  parent_name: string;
  student_name: string;
  age: number;
  grade: string;
  email: string;
  recording_status: string;
  report_status: string;
  enrollment_status: string;
  created_at: string;
}

export default function AdminPage() {
  const [password, setPassword] = useState("");
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [data, setData] = useState<AdminRow[]>([]);
  const [dataLoading, setDataLoading] = useState(false);

  useEffect(() => {
    const stored = sessionStorage.getItem("admin_token");
    if (stored) setToken(stored);
  }, []);

  useEffect(() => {
    if (!token) return;
    setDataLoading(true);
    fetch("/api/admin/registrations", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => {
        if (res.status === 401) {
          setToken(null);
          sessionStorage.removeItem("admin_token");
          return [];
        }
        return res.json();
      })
      .then(setData)
      .catch(() => setData([]))
      .finally(() => setDataLoading(false));
  }, [token]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setAuthError(null);

    fetch("/api/admin/registrations", {
      headers: { Authorization: `Bearer ${password}` },
    })
      .then((res) => {
        if (res.status === 401) {
          setAuthError("Invalid password");
          return;
        }
        sessionStorage.setItem("admin_token", password);
        setToken(password);
        return res.json();
      })
      .then((rows) => {
        if (rows) setData(rows);
      })
      .finally(() => setLoading(false));
  };

  const handleLogout = () => {
    setToken(null);
    sessionStorage.removeItem("admin_token");
  };

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-sm space-y-6 rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-8">
          <h1 className="font-display text-xl font-semibold text-white">Admin Login</h1>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Admin password"
                className="mt-2"
              />
            </div>
            {authError && (
              <p className="text-sm text-red-400">{authError}</p>
            )}
            <Button type="submit" className="w-full bg-emerald-500 text-emerald-950 hover:bg-emerald-400" disabled={loading}>
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : "Login"}
            </Button>
          </form>
          <p className="text-center text-sm text-zinc-500">
            Set ADMIN_PASSWORD in .env for password protection. Leave empty to
            allow access without password.
          </p>
          <Button asChild variant="ghost" className="w-full">
            <Link href="/">Back to home</Link>
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="mx-auto max-w-6xl px-6 py-12">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-2xl font-semibold text-white">
              Admin Dashboard
            </h1>
            <p className="mt-1 text-sm text-zinc-400">
              Registrations and assessment status
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleLogout}>
              Logout
            </Button>
            <Button asChild variant="ghost">
              <Link href="/">Home</Link>
            </Button>
          </div>
        </div>

        {dataLoading ? (
          <div className="mt-12 flex justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-emerald-500" />
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-zinc-800/80">
            <table className="w-full min-w-[600px]">
              <thead>
                <tr className="border-b border-zinc-800 bg-zinc-900/50">
                  <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                    Parent
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                    Student
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                    Age
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                    Recording
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                    Report
                  </th>
                  <th className="px-4 py-3 text-left text-sm font-medium text-zinc-400">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {data.map((row) => (
                  <tr
                    key={row.id}
                    className="border-b border-zinc-800/50 hover:bg-zinc-900/30"
                  >
                    <td className="px-4 py-3 text-sm text-white">
                      {row.parent_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-white">
                      {row.student_name}
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-300">
                      {row.age}
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={
                          row.recording_status === "complete"
                            ? "text-emerald-400"
                            : "text-zinc-500"
                        }
                      >
                        {row.recording_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm">
                      <span
                        className={
                          row.report_status === "available"
                            ? "text-emerald-400"
                            : "text-zinc-500"
                        }
                      >
                        {row.report_status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-sm text-zinc-400">
                      {row.enrollment_status}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.length === 0 && !dataLoading && (
              <div className="py-12 text-center text-zinc-500">
                No registrations yet
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
