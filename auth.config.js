import { canAccessAdminModule, getAdminModuleByPath, getDefaultAdminPath } from './lib/rbac';

// Edge-safe auth config (no Node.js crypto, no bcryptjs)
const authConfig = {
  providers: [], // populated in lib/auth.js with Credentials provider (Node.js only)
  trustHost: true,
  pages: {
    signIn: '/login',
  },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const role = auth?.user?.role;
      const isAdminRoute = nextUrl.pathname.startsWith('/admin');
      const isInvestorRoute = nextUrl.pathname.startsWith('/investor');
      const isLoginPage = nextUrl.pathname === '/login';

      if (isLoggedIn && isLoginPage) {
        const target = role === 'Investor' ? '/investor/dashboard' : '/admin/dashboard';
        return Response.redirect(new URL(target, nextUrl));
      }
      if (isAdminRoute) {
        if (!isLoggedIn) return Response.redirect(new URL('/login', nextUrl));
        if (role === 'Investor') return Response.redirect(new URL('/investor/dashboard', nextUrl));
        const moduleKey = getAdminModuleByPath(nextUrl.pathname);
        if (!canAccessAdminModule(role, moduleKey)) {
          return Response.redirect(new URL(getDefaultAdminPath(role), nextUrl));
        }
      }
      if (isInvestorRoute) {
        if (!isLoggedIn) return Response.redirect(new URL('/login', nextUrl));
        if (role !== 'Investor') return Response.redirect(new URL('/admin/dashboard', nextUrl));
      }
      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.role = token.role;
        session.user.id = token.id;
      }
      return session;
    },
  },
  session: { strategy: 'jwt' },
};

export default authConfig;
