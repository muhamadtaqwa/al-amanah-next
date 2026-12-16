import { redirect } from "next/navigation";
import { GraduationCap, Users } from "lucide-react";
import { getSessionUser } from "@/lib/auth";
import AppShell from "@/components/layout/AppShell";
import { Card } from "@/components/ui/card";

export default async function ExportEmisPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  if (user.role !== "admin") redirect("/");

  return (
    <AppShell user={user}>
      <div className="space-y-4">
        <h2 className="text-lg font-bold text-slate-800">Export EMIS</h2>

        <div className="space-y-3">
          <Card className="px-5 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 bg-[#3D7ABA]/10 rounded-2xl flex items-center justify-center shrink-0">
                  <GraduationCap className="w-6 h-6 text-[#3D7ABA]" />
                </div>
                <h3 className="font-semibold text-sm text-slate-800">
                  Data Santri
                </h3>
              </div>
              <a
                href="/api/export/santri"
                className="bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-5 py-2 rounded-2xl text-xs font-semibold shadow-lg shrink-0 hover:opacity-95 transition"
              >
                Export
              </a>
            </div>
          </Card>

          <Card className="px-5 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 bg-[#20B5E8]/10 rounded-2xl flex items-center justify-center shrink-0">
                  <Users className="w-6 h-6 text-[#20B5E8]" />
                </div>
                <h3 className="font-semibold text-sm text-slate-800">
                  Data Ustadz
                </h3>
              </div>
              <a
                href="/api/export/ustadz"
                className="bg-gradient-to-r from-[#3D7ABA] to-[#20B5E8] text-white px-5 py-2 rounded-2xl text-xs font-semibold shadow-lg shrink-0 hover:opacity-95 transition"
              >
                Export
              </a>
            </div>
          </Card>
        </div>
      </div>
    </AppShell>
  );
}
