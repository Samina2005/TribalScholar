import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PortalShell } from "@/components/layout/portal-shell";
import {
  LayoutDashboard,
  FileText,
  Users,
  BarChart3,
} from "lucide-react";

const adminNav = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/applications", label: "Applications", icon: FileText },
  { href: "/admin/users", label: "Users", icon: Users },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
];

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role === "STUDENT") redirect("/dashboard");

  return (
    <PortalShell
      navItems={adminNav}
      user={{ name: session.user.name, role: session.user.role }}
      logoHref="/admin/dashboard"
    >
      {children}
    </PortalShell>
  );
}
