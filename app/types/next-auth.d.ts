// next-auth.d.ts
import NextAuth, { DefaultSession, DefaultUser, Profile as DefaultProfile } from "next-auth"; // eslint-disable-line @typescript-eslint/no-unused-vars

declare module "next-auth" {
  interface Session {
    user: {
      roles: string[];
      locations?: string[];
    } & DefaultSession["user"];
  }

  interface User extends DefaultUser {
    roles: string[];
    locations?: string[];
  }

  interface Profile extends DefaultProfile {
    groups: string[];
  }
}
