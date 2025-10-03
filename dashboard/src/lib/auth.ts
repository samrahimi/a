/**
 * NextAuth Configuration
 * 
 * Configures authentication with credentials provider using bcryptjs
 * for password verification against the PostgreSQL database.
 */

import { AuthOptions } from 'next-auth';
import CredentialsProvider from 'next-auth/providers/credentials';
import bcrypt from 'bcryptjs';
import { query } from './db';
import type { User } from '../types';

/**
 * NextAuth configuration options
 */
export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: 'Credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          throw new Error('Email and password required');
        }

        try {
          // Get user from database
          const result = await query<User>(
            'SELECT * FROM users WHERE email = $1',
            [credentials.email]
          );

          const user = result.rows[0];

          if (!user) {
            throw new Error('Invalid email or password');
          }

          // Verify password
          const isPasswordValid = await bcrypt.compare(
            credentials.password,
            user.password_hash
          );

          if (!isPasswordValid) {
            throw new Error('Invalid email or password');
          }

          // Return user data (without password hash)
          return {
            id: user.id.toString(),
            email: user.email,
            credits_balance: user.credits_balance,
          };
        } catch (error) {
          console.error('Auth error:', error);
          throw error;
        }
      },
    }),
  ],
  session: {
    strategy: 'jwt',
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      // Initial sign in
      if (user) {
        token.id = user.id;
        token.email = user.email;
        token.credits_balance = (user as any).credits_balance;
      }

      // Update session (for credit balance updates)
      if (trigger === 'update' && session) {
        token.credits_balance = session.credits_balance;
      }

      return token;
    },
    async session({ session, token }) {
      if (token && session.user) {
        session.user = {
          id: parseInt(token.id as string),
          email: token.email as string,
          credits_balance: token.credits_balance as number,
        };
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET,
  debug: process.env.NODE_ENV === 'development',
};