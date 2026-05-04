import NextAuth from 'next-auth';
import Credentials from 'next-auth/providers/credentials';
import dbConnect from '@/lib/db';
import User from '@/models/User';
import authConfig from '@/auth.config';

export const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  providers: [
    Credentials({
      name: 'credentials',
      credentials: {
        identifier: { label: 'Email or Phone', type: 'text' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const rawIdentifier = String(
          credentials?.identifier ?? credentials?.email ?? ''
        ).trim();
        const password = String(credentials?.password ?? '');
        if (!rawIdentifier || !password) return null;

        const normalizedEmail = rawIdentifier.toLowerCase();
        const normalizedPhone = rawIdentifier.replace(/\s+/g, '');

        try {
          await dbConnect();
          const user = await User.findOne({
            isActive: true,
            $or: [
              { email: normalizedEmail },
              { phone: rawIdentifier },
              { phone: normalizedPhone },
            ],
          });
          if (!user) return null;
          const isValid = await user.comparePassword(password);
          if (!isValid) return null;
          return {
            id: user._id.toString(),
            name: user.name,
            email: user.email,
            role: user.role,
          };
        } catch (err) {
          console.error('Auth error:', err);
          return null;
        }
      },
    }),
  ],
});
