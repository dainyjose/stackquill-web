"use client";

import { togglePublished } from "@/actions/blog";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

interface Props {
  slug: string;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
}

export default function PublishToggleButton({ slug, status }: Props) {
  const isPublished = status === "PUBLISHED";
  const [isPending, setIsPending] = useState(false);
  const handleToggle = async () => {
    try {
      setIsPending(true);
      await togglePublished(slug);
    } catch (error) {
      console.error(error);
      alert("Failed to update publishing status");
    } finally {
      setIsPending(false);
    }
  };
  return (
    <button
      type="button"
      onClick={handleToggle}
      disabled={isPending}
      title={isPublished ? "Unpublish blog" : "Publish blog"}
      aria-label={isPublished ? "Unpublish blog" : "Publish blog"}
      className="inline-flex size-9 items-center justify-center rounded-lg border border-border transition-colors hover:bg-muted disabled:cursor-not-allowed disabled:opacity-50"
    >
      {isPublished ? <EyeOff size={16} /> : <Eye size={16} />}
    </button>
  );
}
