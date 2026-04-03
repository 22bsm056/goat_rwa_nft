import { withAuth } from "next-auth/middleware"

export default withAuth({
  pages: { signIn: "/signin" },
  callbacks: {
    authorized({ token, req }) {
      const { pathname } = req.nextUrl
      const isAdminPath = (
        pathname.startsWith("/admin") || 
        pathname.startsWith("/api/admin") || 
        pathname.startsWith("/api/settings")
      )
      
      // Allow access to all other paths
      if (!isAdminPath) return true
      
      // Admin paths require ADMIN role
      return token?.role === "ADMIN"
    },
  },
})

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*", "/api/settings"],
}
