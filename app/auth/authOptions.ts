import { NextAuthOptions } from "next-auth";
import AzureADProvider from "next-auth/providers/azure-ad";
import { AuthorizeUser } from "@/lib/authorizeUser";

export const authOptions: NextAuthOptions = {
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID,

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
    jwt: async ({ token, user, account, profile }) => { // eslint-disable-line @typescript-eslint/no-unused-vars
      if (account && account.access_token) {
        // console.log("account", account);
        // console.log("token", token);
        // console.log("user", user);
        // console.log("profile", profile);
        // token.idToken = account.id_token;
        token.accessToken = account.access_token; // <-- adding the access_token here
      }
      if (profile) {
        const groups = profile?.groups || [];
        const authorization = await AuthorizeUser(groups);
        if (authorization && authorization.roles.includes("admin") && token.email?.endsWith("@simcoe.ca")) {
          authorization.locations.push("COUNTY OF SIMCOE");
        }
        return { ...token, roles: authorization.roles, locations: authorization.locations };
      } else return token;
    },
    session: async ({ session, user, token }) => { // eslint-disable-line @typescript-eslint/no-unused-vars
      return { ...session, user: { ...session.user, roles: token.roles, locations: token.locations } };
    },
  },
};
