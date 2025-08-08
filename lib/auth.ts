import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import type { NextAuthConfig } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { prisma } from "./prisma";
import { OAuth2Config } from "next-auth/providers";

// Minimal Kakao provider
const Kakao = (options: Partial<OAuth2Config> = {}): OAuth2Config => ({
  id: "kakao",
  name: "Kakao",
  type: "oauth",
  checks: ["pkce", "state"],
  clientId: process.env.KAKAO_CLIENT_ID!,
  clientSecret: process.env.KAKAO_CLIENT_SECRET,
  authorization: {
    url: "https://kauth.kakao.com/oauth/authorize",
    params: { scope: "profile_nickname account_email" },
  },
  token: "https://kauth.kakao.com/oauth/token",
  userinfo: {
    url: "https://kapi.kakao.com/v2/user/me",
  },
  profile: (profile: any) => {
    const email = profile?.kakao_account?.email ?? null;
    const name = profile?.kakao_account?.profile?.nickname ?? "Kakao User";
    return {
      id: String(profile.id),
      name,
      email,
    };
  },
  ...options,
});

export const authConfig: NextAuthConfig = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "database" },
  providers: [Google, Kakao()],
  pages: { signIn: "/" },
};

export const { handlers, signIn, signOut, auth } = NextAuth(authConfig);
