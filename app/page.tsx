"use client";
import React from "react";
import Link from "next/link";
import { FaPlus } from "react-icons/fa";
import MapList from "@/components/MapList";

export default function Page() {
  return (
    <div>
      <div className="mb-4 flex justify-end">
        <Link href="/mapconfig/new" className="btn btn-primary">
          <FaPlus className="mr-2" />
          New Map
        </Link>
      </div>
      <MapList />
    </div>
  );
}
