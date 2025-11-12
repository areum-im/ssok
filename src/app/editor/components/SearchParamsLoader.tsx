"use client";

import { useSearchParams } from "next/navigation";
import React from "react";

interface SearchParamsLoaderProps {
  children: (layoutIdFromUrl: string | null) => React.ReactNode;
}

export function SearchParamsLoader({ children }: SearchParamsLoaderProps) {
  const searchParams = useSearchParams();
  const layoutIdFromUrl = searchParams.get("layoutId");

  return <>{children(layoutIdFromUrl)}</>;
}
