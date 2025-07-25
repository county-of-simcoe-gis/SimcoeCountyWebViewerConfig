"use client";

import React from "react";
import Providers from "@/providers";
import AuthProvider from "@/auth/Provider";
import { ThemeProvider } from "@/components/ThemeProvider";
import ClientErrorBoundary from "@/components/ClientErrorBoundary";
import Header from "@/components/Header";
import Modal from "@/components/Modal";

interface ClientWrapperProps {
  children: React.ReactNode;
}

export default function ClientWrapper({ children }: ClientWrapperProps) {
  return (
    <ClientErrorBoundary>
      <AuthProvider>
        <Providers>
          <ThemeProvider>
            <Header />
            <main className="container mx-auto p-1">
              <div className="bg-white dark:bg-gray-800 shadow-md rounded-lg p-2 dark:text-white">{children}</div>
            </main>
            <Modal />
          </ThemeProvider>
        </Providers>
      </AuthProvider>
    </ClientErrorBoundary>
  );
}
