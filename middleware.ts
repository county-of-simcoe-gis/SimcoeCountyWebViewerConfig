import { default as nextAuthMiddleware } from "next-auth/middleware";
import type { NextRequestWithAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

//custom middleware can go here if needed - middleware is a reserved word and the default = middleware from next-auth/middleware is exported above
export default function middleware(req: NextRequestWithAuth) {
  // console.log("middleware", req);

  // If SKIP_AUTH is set, skip authentication (ONLY FOR TESTING PURPOSES)
  if (process.env.SKIP_AUTH != "true") {
    return nextAuthMiddleware(req);
  } else {
    const response = NextResponse.next();
    return response;
  }
}

export const config = {
  // *: zero or more characters
  // +: one or more characters
  // ?: zero or one character

  //Secure everything except Auth routes (those are excluded by next-auth)
  matcher: ["/(.*)"],
};
