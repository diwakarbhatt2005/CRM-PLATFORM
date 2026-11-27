import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { db } from "@/lib/db";
import type { Role } from "@/lib/constants";

const credentialsSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

const DEMO_PASSWORD = "password123";
const DEMO_USERS: Record<string, { name: string; role: Role; title: string }> = {
  "sales@tcgdigital.com": {
    name: "Kavya Iyer",
    role: "SALESPERSON",
    title: "Enterprise Account Executive",
  },
  "manager@tcgdigital.com": {
    name: "Rohan Kapoor",
    role: "MANAGER",
    title: "Regional Sales Manager",
  },
  "admin@tcgdigital.com": {
    name: "Ananya Menon",
    role: "ADMIN",
    title: "VP, Sales Operations",
  },
};

export const { handlers, auth, signIn, signOut } = NextAuth({
  session: { strategy: "jwt", maxAge: 60 * 60 * 24 * 7 },
  pages: { signIn: "/login" },
  trustHost: true,
  providers: [
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const parsed = credentialsSchema.safeParse(credentials);
        if (!parsed.success) return null;

        const email = parsed.data.email.toLowerCase();
        let user = await db.user.findUnique({ where: { email } });

        if (!user && parsed.data.password === DEMO_PASSWORD) {
          const demoUser = DEMO_USERS[email];
          if (!demoUser) return null;

          user = await db.user.upsert({
            where: { email },
            update: {},
            create: {
              email,
              ...demoUser,
              passwordHash: await bcrypt.hash(DEMO_PASSWORD, 10),
            },
          });
        }

        if (!user || !user.isActive) return null;

        const valid = await bcrypt.compare(parsed.data.password, user.passwordHash);
        if (!valid) return null;

        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role as Role,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.title = user.title;
        token.avatarUrl = user.avatarUrl;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "SALESPERSON" | "MANAGER" | "ADMIN";
        session.user.title = (token.title as string | undefined) ?? undefined;
        session.user.avatarUrl = (token.avatarUrl as string | undefined) ?? undefined;
      }
      return session;
    },
  },
});
