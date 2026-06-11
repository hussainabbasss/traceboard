"use client";

import { useOrganization } from "@clerk/nextjs";
import Image from "next/image";

import { cn } from "@/lib/utils";

interface OrganizationBrandMarkProps {
  size?: "sm" | "md" | "lg";
  className?: string;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "O";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[1][0] ?? ""}`.toUpperCase();
}

function hashString(value: string): number {
  let hash = 0;

  for (let index = 0; index < value.length; index += 1) {
    hash = value.charCodeAt(index) + ((hash << 5) - hash);
  }

  return Math.abs(hash);
}

function OrganizationBrandMark({
  size = "md",
  className,
}: OrganizationBrandMarkProps) {
  const { organization, isLoaded } = useOrganization();

  const sizeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-10 w-10 text-sm",
    lg: "h-14 w-14 text-lg",
  };

  if (!isLoaded) {
    return (
      <div
        className={cn(
          "animate-pulse rounded-full bg-active",
          sizeClasses[size],
          className
        )}
        aria-hidden
      />
    );
  }

  if (!organization) {
    return null;
  }

  if (organization.imageUrl) {
    return (
      <Image
        src={organization.imageUrl}
        alt={`${organization.name} logo`}
        width={56}
        height={56}
        className={cn(
          "rounded-full object-cover ring-1 ring-default",
          sizeClasses[size],
          className
        )}
      />
    );
  }

  const hue = hashString(organization.id) % 360;

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-full font-semibold text-primary ring-1 ring-default",
        sizeClasses[size],
        className
      )}
      style={{
        background: `linear-gradient(135deg, hsl(${hue} 55% 42%), hsl(${(hue + 40) % 360} 60% 32%))`,
      }}
      aria-hidden
    >
      {getInitials(organization.name)}
    </div>
  );
}

export { OrganizationBrandMark, getInitials };
