"use client";

import { useEffect } from "react";

export default function ClearBookingsStorage() {
  useEffect(() => {
    sessionStorage.removeItem("lastViewedEmail");
  }, []);
  return null;
}
