// "esri/portal/Portal",
// "esri/identity/OAuthInfo",
// "esri/identity/IdentityManager",
// "esri/portal/PortalQueryParams";

// Remove static imports and use dynamic imports
// import OAuthInfo from "@arcgis/core/identity/OAuthInfo";
// import IdentityManager from "@arcgis/core/identity/IdentityManager";

// Default configuration
const defaultConfig = {
  securedArcGIS: {
    appId: process.env.NEXT_PUBLIC_ESRI_APP_ID || "REDACTED_ESRI_APP_ID",
    portalUrl: process.env.NEXT_PUBLIC_ESRI_PORTAL_URL || "https://portal.example.com/arcgis",
    maxActiveTime: 43200000, // 12 hours in ms
  },
  apiUrlSecured: "/api/",
};

let credential = undefined;
let oauthInfo = undefined;
let IdentityManager = undefined;

// Helper to load ESRI modules using dynamic import
const loadEsriModules = async () => {
  if (typeof window === "undefined") {
    console.log("Running on server - skipping ESRI module loading");
    return { OAuthInfo: null, IdentityManager: null };
  }

  try {
    const [OAuthInfoModule, IdentityManagerModule] = await Promise.all([import("@arcgis/core/identity/OAuthInfo"), import("@arcgis/core/identity/IdentityManager")]);

    return {
      OAuthInfo: OAuthInfoModule.default,
      IdentityManager: IdentityManagerModule.default,
    };
  } catch (error) {
    console.error("Error loading ESRI modules:", error);
    return { OAuthInfo: null, IdentityManager: null };
  }
};

const initialize = async (appId, portalUrl) => {
  if (typeof window === "undefined") return;

  if (!oauthInfo) {
    console.log("Initializing ESRI auth with appId:", appId, "portalUrl:", portalUrl);

    try {
      const { OAuthInfo, IdentityManager: IdentityManagerModule } = await loadEsriModules();

      if (!OAuthInfo || !IdentityManagerModule) {
        console.warn("ESRI modules failed to load");
        return;
      }

      // Store IdentityManager for reuse
      IdentityManager = IdentityManagerModule;

      oauthInfo = new OAuthInfo({
        appId,
        portalUrl,
        flowType: "implicit",
        preserveUrlHash: false,
        popup: false,
        expiration: 20160, //Set to max allowed (14 days) but this will be limited by the server max value
      });

      IdentityManager.registerOAuthInfos([oauthInfo]);
    } catch (error) {
      console.error("Error initializing ESRI auth:", error);
    }
  }
};

const checkCurrentStatus = async () => {
  if (typeof window === "undefined") return null;

  try {
    if (!oauthInfo || !oauthInfo.portalUrl) {
      console.warn("oauthInfo not properly initialized");
      return null;
    }

    if (!IdentityManager) {
      const { IdentityManager: IdentityManagerModule } = await loadEsriModules();
      if (!IdentityManagerModule) {
        console.warn("IdentityManager module failed to load");
        return null;
      }
      IdentityManager = IdentityManagerModule;
    }

    return await IdentityManager.checkSignInStatus(`${oauthInfo.portalUrl}/sharing`);
  } catch (err) {
    console.error("Error checking status:", err);
    return null;
  }
};

const signIn = async () => {
  if (typeof window === "undefined") return null;

  if (!credential) {
    try {
      credential = await checkCurrentStatus();
      if (!credential) {
        try {
          credential = await fetchCredentials();
        } catch (innerError) {
          console.error("Failed to fetch credentials:", innerError);
          return null;
        }
      }
    } catch {
      try {
        credential = await fetchCredentials();
      } catch (innerError) {
        console.error("Failed to fetch credentials:", innerError);
        return null;
      }
    }
  }

  return credential;
};

export const signOut = async () => {
  if (typeof window === "undefined") return;

  try {
    // make sure the identitymanager has the credential so it can destroy it
    await signIn();

    if (!IdentityManager) {
      const { IdentityManager: IdentityManagerModule } = await loadEsriModules();
      if (!IdentityManagerModule) {
        console.warn("IdentityManager module failed to load during signOut");
        return;
      }
      IdentityManager = IdentityManagerModule;
    }

    IdentityManager.destroyCredentials();
  } catch (error) {
    console.error("Error during sign out:", error);
  }
};

const fetchCredentials = async () => {
  if (typeof window === "undefined") return null;

  try {
    if (!oauthInfo || !oauthInfo.portalUrl) {
      console.warn("oauthInfo not properly initialized for fetchCredentials");
      return null;
    }

    if (!IdentityManager) {
      const { IdentityManager: IdentityManagerModule } = await loadEsriModules();
      if (!IdentityManagerModule) {
        console.warn("IdentityManager module failed to load during fetchCredentials");
        return null;
      }
      IdentityManager = IdentityManagerModule;
    }

    credential = await IdentityManager.getCredential(`${oauthInfo.portalUrl}/sharing`, {
      error: null,
      oAuthPopupConfirmation: false,
      token: null,
    });
    return credential;
  } catch (err) {
    console.error("Error fetching credentials:", err);
    return null;
  }
};

export const login = async (callback) => {
  if (typeof window === "undefined") {
    if (callback) callback(null);
    return;
  }

  try {
    // Try to get config from window if available, otherwise use default
    const configSecured = defaultConfig;

    // Initialize with config values or fallback to environment variables
    await initialize(
      configSecured.securedArcGIS.appId || process.env.NEXT_PUBLIC_ESRI_APP_ID,
      configSecured.securedArcGIS.portalUrl || process.env.NEXT_PUBLIC_ESRI_PORTAL_URL || "https://www.arcgis.com"
    );

    // Use Promise-based approach
    let creds = new Promise((resolve, reject) => {
      signIn().then(
        (result) => {
          if (!result || !result.token) {
            console.warn("SignIn returned invalid result");
            reject(new Error("Invalid authentication result"));
          } else {
            resolve(result);
          }
        },
        (err) => {
          console.error("SignIn error:", err);
          reject(err);
        }
      );
    });

    creds.then(
      (result) => {
        if (!callback) return result;
        else callback(result);
      },
      (error) => {
        console.error("Failed to obtain credentials:", error);
        if (callback) callback(null);
      }
    );
  } catch (err) {
    console.error("Login error:", err);
    if (callback) callback(null);
  }
};

export function processToken(esriLogin, callback = undefined) {
  try {
    // Try to get config from window if available, otherwise use default
    const configSecured = defaultConfig;

    //Process session object if redirect option was used instead of popup
    if (esriLogin && esriLogin["/"]) {
      const esriServer = Object.keys(esriLogin["/"])[0];
      esriLogin["expires_in"] = esriLogin["/"][esriServer].expires - Date.now();
      esriLogin["username"] = esriLogin["/"][esriServer].userId;
      esriLogin["ssl"] = esriLogin["/"][esriServer].ssl;
      esriLogin["access_token"] = esriLogin["/"][esriServer].token;
      esriLogin["state"] = { portalUrl: esriServer };
      delete esriLogin["/"];
    }

    if (!esriLogin) {
      console.error("No login information provided to processToken");
      if (callback) callback(null);
      return null;
    }

    const currentTime = Date.now();
    if (!esriLogin["IssueDate"]) esriLogin["IssueDate"] = currentTime;
    if (!esriLogin["RenewalDate"]) esriLogin["RenewalDate"] = currentTime + parseInt(esriLogin.expires_in || 3600000) - (configSecured.securedArcGIS.maxActiveTime || 43200000);

    if (esriLogin["access_token"]) sessionStorage.removeItem("esriJSAPIOAuth");
    window.localStorage.setItem("ArcGIS_Token", esriLogin);

    if (callback) callback(esriLogin);
    return esriLogin;
  } catch (err) {
    console.error("Process token error:", err);
    if (callback) callback(null);
    return null;
  }
}

export async function getAccessToken(callback) {
  try {
    // Try to get config from window if available, otherwise use default
    const configSecured = defaultConfig;

    // Token expiration logger
    const logTokenExpiration = (tokenInfo) => {
      console.log(`[getAccessToken] Token will expire at ${new Date(tokenInfo.RenewalDate).toLocaleString()}`);
    };

    // Try to get token from storage
    let esriLogin = sessionStorage.getItem("esriJSAPIOAuth");
    if (esriLogin) {
      try {
        processToken(JSON.parse(esriLogin), (retLogin) => {
          esriLogin = retLogin;
        });
      } catch (e) {
        console.warn("[getAccessToken] Error processing stored token:", e);
        esriLogin = null;
      }
    } else {
      esriLogin = window.localStorage.getItem("ArcGIS_Token");
    }

    // If we have a valid token, use it
    if (esriLogin && esriLogin.access_token && Date.now() < esriLogin.RenewalDate) {
      logTokenExpiration(esriLogin);
      if (callback) {
        callback(esriLogin.access_token);
      } else return esriLogin.access_token;
    } else {
      // Otherwise get a new token
      login((esriResult) => {
        // Add null check for esriResult
        if (!esriResult) {
          console.error("[getAccessToken] Authentication failed, no token available");
          if (callback) callback(null);
          return;
        }

        processToken(
          {
            expires_in: esriResult?.expires ? esriResult.expires - Date.now() : 3600000,
            IssueDate: esriResult?.creationTime || Date.now(),
            ExpiryDate: esriResult?.expires || Date.now() + 3600000,
            RenewalDate: esriResult?.expires ? parseInt(esriResult.expires) - (configSecured.securedArcGIS.maxActiveTime || 43200000) : Date.now() + 3600000,
            username: esriResult?.userId,
            ssl: esriResult?.ssl || true,
            access_token: esriResult?.token,
            state: { portalUrl: esriResult?.server || "https://www.arcgis.com" },
          },
          (retLogin) => {
            esriLogin = retLogin;
            if (!esriLogin) {
              console.error("[getAccessToken] Failed to process token");
              if (callback) callback(null);
              return;
            }

            if (esriLogin && Date.now() < (esriLogin.RenewalDate || Date.now() + 3600000)) {
              if (callback) {
                callback(esriLogin.access_token);
              }
            } else {
              console.error("[getAccessToken] Token is already expired");
              if (callback) callback(null);
            }
          }
        );
      });
    }
  } catch (err) {
    console.error("[getAccessToken] Error in token acquisition process:", err);
    console.error(
      "[getAccessToken] Error details:",
      JSON.stringify(
        {
          message: err.message,
          stack: err.stack,
          name: err.name,
        },
        null,
        2
      )
    );

    if (callback) {
      callback(null);
    } else {
      return null;
    }
  }
}
