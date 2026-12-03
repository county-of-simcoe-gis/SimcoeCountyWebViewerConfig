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

// Secure (__Secure- prefixed) cookies only work over https. Derive it from NEXTAUTH_URL, as next-auth's
// getToken does, so a production build served over plain http (e.g. local Docker) still finds its session.
const useSecure = (process.env.NEXTAUTH_URL || "").startsWith("https://");
const securePrefix = useSecure ? "__Secure-" : "";

export const authOptions: NextAuthOptions = {
  providers: [
    AzureADProvider({
      clientId: process.env.AZURE_AD_CLIENT_ID!,
      clientSecret: process.env.AZURE_AD_CLIENT_SECRET!,
      tenantId: process.env.AZURE_AD_TENANT_ID,
      authorization: {
        params: {
          scope: `openid profile email offline_access${process.env.GEOSERVER_SCOPE ? ` ${process.env.GEOSERVER_SCOPE}` : ""}`,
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
  // debug: true,
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
  },
  // Add these configuration options to properly handle basePath
  useSecureCookies: useSecure,
  // Configure cookies to use the basePath instead of root path
  // This prevents cookies from being sent to other sites on the same domain
  cookies: {
    sessionToken: {
      name: `${securePrefix}next-auth.session-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: process.env.NEXT_PUBLIC_BASE_PATH || "/",
        secure: useSecure,
      },
    },
    callbackUrl: {
      name: `${securePrefix}next-auth.callback-url`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: process.env.NEXT_PUBLIC_BASE_PATH || "/",
        secure: useSecure,
      },
    },
    csrfToken: {
      name: `${securePrefix}next-auth.csrf-token`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: process.env.NEXT_PUBLIC_BASE_PATH || "/",
        secure: useSecure,
      },
    },
    state: {
      name: `${securePrefix}next-auth.state`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: process.env.NEXT_PUBLIC_BASE_PATH || "/",
        secure: useSecure,
        maxAge: 900, // 15 minutes
      },
    },
    pkceCodeVerifier: {
      name: `${securePrefix}next-auth.pkce.code_verifier`,
      options: {
        httpOnly: true,
        sameSite: "lax",
        path: process.env.NEXT_PUBLIC_BASE_PATH || "/",
        secure: useSecure,
        maxAge: 900, // 15 minutes
      },
    },
  },
  // Define URLs explicitly
  pages: {
    signIn: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/signin`,
    signOut: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/signout`,
    error: `${process.env.NEXT_PUBLIC_BASE_PATH || ""}/error`,
  },
  callbacks: {
    signIn: async ({ profile }) => {
      // Check if user has required roles during sign-in
      if (profile) {
        const groups = profile?.groups || [];
        const authorization = await AuthorizeUser(groups);

        // Check if user has admin or editor roles
        const hasRequiredRole = authorization.roles.some((role) => role.toLowerCase() === "admin" || role.toLowerCase() === "editor");

        if (!hasRequiredRole) {
          if (process.env.NODE_ENV !== "production") {
            console.warn(`AccessDenied: token has ${groups.length} group(s) [${groups.join(", ")}], matched roles [${authorization.roles.join(", ")}]. Map one of these group ids to an admin/editor row for app ${process.env.AZURE_AD_CLIENT_ID} in tbl_security_roles (docker: SEED_ADMIN_GROUP_ID).`);
          }
          // User doesn't have required roles, deny access
          // NextAuth will redirect to the error page with error=AccessDenied
          throw new Error("AccessDenied");
        }
      }

      return true;
    },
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
        extendedToken.roles = authorization.roles;
        extendedToken.locations = authorization.locations;
      }
      return extendedToken;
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
    // redirect: async ({ url, baseUrl }) => {
    //   // If the URL starts with a slash, it's a relative URL
    //   if (url.startsWith("/")) {
    //     // The baseUrl already includes the basePath since we set NEXTAUTH_URL correctly
    //     return `${baseUrl}${url}`;
    //   }

    //   // If URL is on the same origin as the baseUrl
    //   else if (new URL(url).origin === new URL(baseUrl).origin) {
    //     return url;
    //   }

    //   // Default to the baseUrl (which includes the basePath)
    //   return baseUrl;
    // },
  },
};
