import { NextAuthOptions } from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";
import { AuthorizeUser } from "@/lib/authorizeUser";
import { JWT } from "next-auth/jwt";

interface ExtendedToken extends JWT {
  accessToken?: string;
  refreshToken?: string;
  accessTokenExpires?: number;
  error?: string;
  roles?: string[];
  locations?: string[];
  email?: string;
}

export const authOptions: NextAuthOptions = {
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID,
      authorization: {
        params: {
          scope: `openid profile email offline_access${process.env.GEOSERVER_SCOPE ? ` ${process.env.GEOSERVER_SCOPE}` : ""}`,
          // Add additional scopes as needed, for example:
          // scope: "openid profile email User.Read Calendar.Read",
        },
      },

      profile(profile) {
        return {
          id: profile.sub,
          name: profile.name ?? profile.preferred_username,
          email: profile.email,
          groups: profile.groups,
          roles: [],
          locations: [],
        };
      },
    }),
  ],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  callbacks: {
    jwt: async ({ token, account, profile }) => {
      const extendedToken = token as ExtendedToken;

      if (account) {
        // console.log("account", account);
        // console.log("token", token);
        // console.log("user", user);
        // console.log("profile", profile);
        // token.idToken = account.id_token;
        extendedToken.accessToken = account.access_token;
        extendedToken.refreshToken = account.refresh_token;
        extendedToken.accessTokenExpires = account.expires_at ? account.expires_at * 1000 : undefined;
      }
      if (profile) {
        const groups = profile?.groups || [];
        const authorization = await AuthorizeUser(groups);
        if (authorization && authorization.roles.includes("admin") && extendedToken.email?.endsWith("@simcoe.ca")) {
          authorization.locations.push("COUNTY OF SIMCOE");
        }
        return { ...extendedToken, roles: authorization.roles, locations: authorization.locations };
      } else return extendedToken;
    },
    session: async ({ session, token }) => {
      const extendedToken = token as ExtendedToken;
      return {
        ...session,
        user: {
          ...session.user,
          roles: extendedToken.roles,
          locations: extendedToken.locations,
        },
      };
    },
  },
};
