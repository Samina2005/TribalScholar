import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ProfileClient } from "@/components/profile/profile-client";

export default async function ProfilePage() {
  const session = await auth();

  const rawProfile = session
    ? await prisma.studentProfile.findUnique({
        where: { userId: session.user.id },
      })
    : null;

  // Serialize dates → strings so the client component receives plain JSON
  const profile = rawProfile ? JSON.parse(JSON.stringify(rawProfile)) : null;

  return (
    <ProfileClient
      profile={profile}
      userName={session?.user.name ?? "Student"}
    />
  );
}
