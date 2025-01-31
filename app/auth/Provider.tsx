"use client";
import React, { ReactNode } from "react";
import { SessionProvider } from "next-auth/react";
const AuthProvider = ({ children }: { children: ReactNode }) => {
  if (process.env.NODE_ENV === "development" || !process.env.BASE_PATH) return <SessionProvider>{children}</SessionProvider>;
  else return <SessionProvider basePath={`${process.env.BASE_PATH}/api/auth`}>{children}</SessionProvider>;
};

export default AuthProvider;
