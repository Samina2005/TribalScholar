import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import type { UserRole } from "@/generated/prisma/enums";

class SignInFailed extends CredentialsSignin {
  constructor(code: "invalid_credentials" | "account_disabled") {
    super();
    this.code = code;
  }
}

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt" },
  trustHost: true,
  pages: {
    signIn: "/login",
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = (credentials.email as string).trim().toLowerCase();
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) throw new SignInFailed("invalid_credentials");

        const valid = await bcrypt.compare(
          credentials.password as string,
          user.passwordHash
        );
        if (!valid) throw new SignInFailed("invalid_credentials");

        if (!user.isActive) throw new SignInFailed("account_disabled");

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          state: user.state,
          district: user.district,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.role = (user as { role: UserRole }).role;
        token.state = (user as { state: string | null }).state ?? null;
        token.district = (user as { district: string | null }).district ?? null;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id as string;
      session.user.role = token.role as UserRole;
      session.user.state = token.state as string | null;
      session.user.district = token.district as string | null;
      return session;
    },
  },
});
