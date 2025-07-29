"use client";

import React from "react";
import AuthWrapper from "@/components/AuthWrapper";
import { FaExternalLinkAlt, FaDownload } from "react-icons/fa";

export default function HelpPage() {
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH || "";
  const pdfUrl = `${basePath}/UserGuide.pdf`;

  return (
    <AuthWrapper>
      <div className="h-full">
        <div className="mb-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Help & Documentation</h1>
            <p className="text-gray-600 dark:text-gray-300 mt-1">User guide for the OpenGIS Map Configuration tool</p>
          </div>
          <div className="flex gap-2">
            <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline btn-sm">
              <FaExternalLinkAlt className="mr-2" />
              Open in New Tab
            </a>
            <a href={pdfUrl} download="UserGuide.pdf" className="btn btn-primary btn-sm">
              <FaDownload className="mr-2" />
              Download PDF
            </a>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md overflow-hidden">
          <div className="h-[calc(100vh-200px)] min-h-[600px]">
            <iframe src={pdfUrl} className="w-full h-full border-0" title="User Guide PDF" loading="lazy">
              <div className="p-8 text-center">
                <p className="text-gray-600 dark:text-gray-300 mb-4">Your browser doesn&apos;t support PDF viewing inline.</p>
                <a href={pdfUrl} target="_blank" rel="noopener noreferrer" className="btn btn-primary">
                  <FaExternalLinkAlt className="mr-2" />
                  Open PDF in New Tab
                </a>
              </div>
            </iframe>
          </div>
        </div>
      </div>
    </AuthWrapper>
  );
}
