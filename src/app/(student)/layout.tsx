import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { PortalShell } from "@/components/layout/portal-shell";
import {
  LayoutDashboard,
  GraduationCap,
  FileText,
  User,
} from "lucide-react";

const studentNav = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/schemes", label: "Browse Schemes", icon: GraduationCap },
  { href: "/applications", label: "My Applications", icon: FileText },
  { href: "/profile", label: "Profile", icon: User },
];

export default async function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session) redirect("/login");
  if (session.user.role !== "STUDENT") redirect("/admin/dashboard");

  return (
    <PortalShell
      navItems={studentNav}
      user={{ name: session.user.name, role: session.user.role }}
      logoHref="/dashboard"
    >
      {children}
    </PortalShell>
  );
}
