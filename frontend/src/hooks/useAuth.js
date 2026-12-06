
"use client";

import { useContext } from "react";
import { AuthContext } from "@/components/AuthProvider";

export default function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider."
    );
  }

  return context;
}
