"use client";
import React from "react";
import { FaPlus } from "react-icons/fa";
import MapList from "@/components/MapList";
import axiosInstance from "@/lib/axiosInstance";
import { useRouter } from "next/navigation";
import AuthWrapper from "@/components/AuthWrapper";

export default function Page() {
  const router = useRouter();

  const handleNewMap = async () => {
    try {
      // Call the copy endpoint without a versionId - the API will use the template
      const response = await axiosInstance.post("/map/copy", {});

      if (response.status === 201) {
        // Redirect to the new map's configuration page
        router.push(`/mapconfig/${response.data.parent_id}`);
      }
    } catch (error) {
      console.error("Error creating new map:", error);
    }
  };

  return (
    <AuthWrapper>
      <div>
        <div className="mb-4 flex justify-end">
          <button onClick={handleNewMap} className="btn btn-primary">
            <FaPlus className="mr-2" />
            New Map
          </button>
        </div>
        <MapList />
      </div>
    </AuthWrapper>
  );
}
