import type { NextAuthOptions } from "next-auth"
import NextAuth from "next-auth"
import CredentialsProvider from "next-auth/providers/credentials"
import bcrypt from "bcryptjs"
import { prisma } from "@/lib/db"

function envBool(name: string): boolean {
  const v = String(process.env[name] ?? "").toLowerCase().trim()
  return v === "true" || v === "1" || v === "yes" || v === "on"
}

export const authOptions: NextAuthOptions = {
  // Credentials provider cannot use database sessions when it is the only provider (NextAuth assertion).
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  secret: process.env.NEXTAUTH_SECRET,
  pages: { signIn: "/signin" },
  providers: [
    CredentialsProvider({
      name: "Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = credentials?.email?.toLowerCase().trim()
        const password = credentials?.password ?? ""
        if (!email || !password) return null

        const bootstrapEmail = process.env.ADMIN_BOOTSTRAP_EMAIL?.toLowerCase().trim()
        const bootstrapPassword = process.env.ADMIN_BOOTSTRAP_PASSWORD ?? ""
        const allowBootstrapFlag = envBool("ALLOW_BOOTSTRAP_ADMIN")
        const isProd = process.env.NODE_ENV === "production"

        try {
          const existing = await prisma.user.findUnique({ where: { email } })

          // Create first admin when email/password match env bootstrap credentials and:
          // - ALLOW_BOOTSTRAP_ADMIN is enabled, OR
          // - non-production and DB has zero users (fresh install; avoids 401 when flag was left false)
          const bootstrapCredentialsOk =
            Boolean(bootstrapEmail && bootstrapPassword && email === bootstrapEmail && password === bootstrapPassword)

          if (bootstrapCredentialsOk) {
            const userCount = await prisma.user.count()
            const canBootstrap =
              allowBootstrapFlag || (!isProd && userCount === 0)

            if (canBootstrap) {
              if (!existing) {
                const passwordHash = await bcrypt.hash(password, 12)
                const u = await prisma.user.create({
                  data: { email, passwordHash, role: "ADMIN" },
                })
                return { id: u.id, email: u.email, name: u.email, role: u.role }
              }
              // Wallet flow may have created this row without a password — attach bootstrap password + admin role
              if (!existing.passwordHash) {
                const passwordHash = await bcrypt.hash(password, 12)
                const u = await prisma.user.update({
                  where: { id: existing.id },
                  data: { passwordHash, role: "ADMIN" },
                })
                return { id: u.id, email: u.email, name: u.email, role: u.role }
              }
            }
          }

          if (!existing?.passwordHash) return null
          const ok = await bcrypt.compare(password, existing.passwordHash)
          if (!ok) return null

          return { id: existing.id, email: existing.email, name: existing.email, role: existing.role }
        } catch (e) {
          console.error("[next-auth authorize]", e)
          return null
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.sub = user.id
        token.role = user.role ?? "INVESTOR"
      }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? ""
        session.user.role = token.role ?? "INVESTOR"
      }
      return session
    },
  },
}

export const authHandler = NextAuth(authOptions)

