/**
 * SkillBadge.tsx — Reusable skill chip component
 */
import React from "react";

interface SkillBadgeProps {
  skill: string;
  variant?: "green" | "red" | "blue" | "yellow";
}

export default function SkillBadge({ skill, variant = "blue" }: SkillBadgeProps) {
  return (
    <span className={`badge badge-${variant}`}>
      {skill}
    </span>
  );
}
