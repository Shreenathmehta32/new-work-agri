"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

export const INDIAN_STATES = [
  "All India",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
] as const;

interface LocationContextValue {
  selectedState: string;
  detectedState: string | null;
  isDetecting: boolean;
  setSelectedState: (state: string) => void;
  redetectState: () => void;
}

const LocationContext = createContext<LocationContextValue | undefined>(undefined);
const STORAGE_KEY = "krishi_selected_state";

function matchIndianState(rawState?: string): string | null {
  if (!rawState) return null;
  const normalized = rawState.trim().toLowerCase();
  const exact = INDIAN_STATES.find((s) => s.toLowerCase() === normalized);
  if (exact) return exact;
  return INDIAN_STATES.find((s) => normalized.includes(s.toLowerCase())) ?? null;
}

export function LocationProvider({ children }: { children: React.ReactNode }) {
  const [selectedState, setSelectedStateInternal] = useState<string>("All India");
  const [detectedState, setDetectedState] = useState<string | null>(null);
  const [isDetecting, setIsDetecting] = useState<boolean>(false);

  const setSelectedState = (state: string) => {
    setSelectedStateInternal(state);
    try {
      localStorage.setItem(STORAGE_KEY, state);
    } catch {
      // Ignore storage errors
    }
  };

  const detectFromGeolocation = (applySelection: boolean) => {
    if (typeof window === "undefined" || !navigator.geolocation) return;
    setIsDetecting(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`,
            { headers: { "Accept-Language": "en" } }
          );
          if (res.ok) {
            const data = await res.json();
            const matched = matchIndianState(data?.address?.state);
            if (matched) {
              setDetectedState(matched);
              if (applySelection) {
                setSelectedState(matched);
              }
            }
          }
        } catch {
          // Ignore reverse-geocoding failures; keep default
        } finally {
          setIsDetecting(false);
        }
      },
      () => {
        setIsDetecting(false);
      },
      { enableHighAccuracy: false, timeout: 7000, maximumAge: 600000 }
    );
  };

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved && INDIAN_STATES.includes(saved as (typeof INDIAN_STATES)[number])) {
        setSelectedStateInternal(saved);
        detectFromGeolocation(false);
        return;
      }
    } catch {
      // Ignore storage errors
    }
    detectFromGeolocation(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const redetectState = () => detectFromGeolocation(true);

  return (
    <LocationContext.Provider
      value={{ selectedState, detectedState, isDetecting, setSelectedState, redetectState }}
    >
      {children}
    </LocationContext.Provider>
  );
}

export function useUserLocation() {
  const ctx = useContext(LocationContext);
  if (!ctx) {
    throw new Error("useUserLocation must be used within a LocationProvider");
  }
  return ctx;
}
