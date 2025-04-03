import { getSession } from "next-auth/react";
import axiosInstance from "@/lib/axiosInstance";

async function getBearerToken(callback) {
  try {
    // Get the NextAuth session
    const session = await getSession();

    if (!session) {
      console.log("No active session");
      callback({ error: 1 });
      return;
    }
    const { data: token } = await axiosInstance.get("/auth/token");
    if (token.error) {
      console.error("Error getting token:", token.error);
      callback({ error: 1 });
      return;
    }
    if (token.accessToken) {
      if (token.expires < new Date().getTime()) {
        console.log("Token expired, refreshing...");
        const { data: refreshedToken } = await axiosInstance.post("/auth/refresh");
        if (refreshedToken.error) {
          console.error("Error refreshing token:", refreshedToken.error);
          callback({ error: 1 });
          return;
        }
        token.accessToken = refreshedToken.accessToken;
        token.expires = refreshedToken.expires;
      }
      callback(`Bearer ${token.accessToken}`);
      return;
    }
  } catch (error) {
    console.error("Error getting NextAuth session:", error);
    callback({ error: 1 });
  }
}

function privateFetch(url, method, headers, mode, type, body, callback) {
  // Add timeout support using AbortController
  const controller = new AbortController();
  const timeoutId = setTimeout(() => {
    controller.abort();
    console.warn(`[privateFetch] Request timed out for URL: ${url}`);
  }, 15000); // 15 second timeout

  return fetch(url, {
    method: method,
    mode: mode,
    headers: headers,
    body: body,
    signal: controller.signal, // Add abort signal
    //cache: "no-cache", // *default, no-cache, reload, force-cache, only-if-cached
    //referrerPolicy: "no-referrer", // no-referrer, *no-referrer-when-downgrade, origin, origin-when-cross-origin, same-origin, strict-origin, strict-origin-when-cross-origin, unsafe-url
    credentials: "omit", // include, same-origin, *omit
    //redirect: "follow", // manual, *follow, error
  })
    .then((response) => {
      // Clear the timeout since we got a response
      clearTimeout(timeoutId);

      if (response.status === 200)
        switch (type) {
          case "json":
            return response.json();
          case "text":
            return response.text();
          case "blob":
            return response.blob();
          default:
            return response.json();
        }
      else return `ERROR - ${response.status} - ${response.statusText}`;
    })
    .then((responseValue) => {
      // CALLBACK WITH RESULT
      callback(responseValue);
    })
    .catch((error) => {
      // Clear the timeout in case of error
      clearTimeout(timeoutId);

      // Log detailed error information
      console.warn(`[privateFetch] Error fetching URL: ${url}`);
      console.warn(`[privateFetch] Error details:`, error.name, error.message);

      // Check if this was an abort error (timeout)
      if (error.name === "AbortError") {
        callback(`ERROR - Request timed out after 15 seconds: ${url}`);
      } else if (error.name === "TypeError" && error.message === "Failed to fetch") {
        // This is often a CORS or network error
        callback(`ERROR - Network error (possibly CORS or unreachable host): ${url}`);
      } else {
        callback(`ERROR - ${error.name}: ${error.message}`);
      }
    });
}
export function get(url, params = {}, callback) {
  let { mode, headers, useBearerToken, type, body, redirect, referrer, xhrFields } = params;
  const method = "GET";
  if (!mode) mode = "cors";
  if (!useBearerToken) useBearerToken = false;
  if (!type) type = "json";
  if (!headers) headers = {};
  if (!redirect) redirect = "";
  if (!referrer) referrer = "";
  if (!xhrFields) xhrFields = {};

  if (params.useBearerToken) {
    getBearerToken((token) => {
      headers = {
        Authorization: token,
        ...headers,
      };
      privateFetch(url, method, headers, mode, type, body, (result) => {
        callback(result);
      });
    });
  } else {
    privateFetch(url, method, headers, mode, type, body, (result) => {
      callback(result);
    });
  }
}

export function post(url, params = {}, callback) {
  let { mode, headers, useBearerToken, type, body } = params;
  const method = "POST";
  if (!mode) mode = "cors";
  if (!useBearerToken) useBearerToken = false;
  if (!type) type = "json";
  if (!headers) headers = { "Content-Type": "application/json" };

  if (params.useBearerToken) {
    getBearerToken((token) => {
      headers = {
        Authorization: token,
        ...headers,
      };
      return privateFetch(url, method, headers, mode, type, body, (result) => {
        callback(result);
      });
    });
  } else {
    return privateFetch(url, method, headers, mode, type, body, (result) => {
      callback(result);
    });
  }
}

export function del(url, params = {}, callback) {
  let { mode, headers, useBearerToken, type, body } = params;
  const method = "DELETE";
  if (!mode) mode = "cors";
  if (!useBearerToken) useBearerToken = false;

  if (!type) type = "json";
  if (!headers) headers = {};

  if (params.useBearerToken) {
    getBearerToken((token) => {
      headers = {
        Authorization: token,
        ...headers,
      };
      return privateFetch(url, method, headers, mode, type, body, (result) => {
        callback(result);
      });
    });
  } else {
    return privateFetch(url, method, headers, mode, type, body, (result) => {
      callback(result);
    });
  }
}

export function downloadFile(url, params = {}, callback = undefined) {
  params["type"] = "blob";
  params["xhrFields"] = { responseType: "blob" };
  params["redirect"] = "follow"; // manual, *follow, error
  params["referrer"] = "no-referrer"; // no-referrer, *client
  getBearerToken((token) => {
    fetch(url, {
      method: "GET", // *GET, POST, PUT, DELETE, etc.
      mode: "cors", // no-cors, cors, *same-origin
      cache: "no-cache", // *default, no-cache, reload, force-cache, only-if-cached
      credentials: "same-origin", // include, *same-origin, omit
      headers: { Authorization: token },
      redirect: "follow", // manual, *follow, error
      referrer: "no-referrer", // no-referrer, *client
      xhrFields: {
        responseType: "blob",
      },
    })
      .then((response) => response.blob())
      .then((blob) => {
        download(blob, params.fileName, { isBlob: true });
        if (callback) callback();
      });
  });
}
export function createObjectURL(blob) {
  if (window.webkitURL) {
    return window.webkitURL.createObjectURL(blob);
  } else if (window.URL && window.URL.createObjectURL) {
    return window.URL.createObjectURL(blob);
  } else {
    return null;
  }
}
function download(url, filename = undefined, options = undefined) {
  if (!options) options = {};
  try {
    if (options.isBlob) {
      url = this.createObjectURL(url);
    }
    var link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noopener noreferrer");
    if (filename) link.setAttribute("download", filename);

    document.body.appendChild(link); // Required for FF
    link.click();
    document.body.removeChild(link); //afterwards we remove the element again
  } catch (error) {
    console.log(error);
    window.open(url, `_blank`);
  }
}
