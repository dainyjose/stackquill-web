"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2 } from "lucide-react";
import { deleteBlog } from "@/actions/blog";

interface DeleteBlogButtonProps {
  slug: string;
}

export default function DeleteBlogButton({ slug }: DeleteBlogButtonProps) {
  const router = useRouter();
  const [isPending, setIsPending] = useState(false);

  const handleDelete = async () => {
    const confirmed = window.confirm("Are you sure you want to delete this blog?");

    if (!confirmed) return;

    try {
      setIsPending(true);

      await deleteBlog(slug);

      router.refresh();
    } catch (error) {
      console.error(error);
      alert("Failed to delete blog");
    } finally {
      setIsPending(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleDelete}
      disabled={isPending}
      title="Delete blog"
      aria-label="Delete blog"
      className="inline-flex size-9 items-center justify-center rounded-lg border border-red-500/30 text-red-500 transition-colors hover:bg-red-500/10 disabled:cursor-not-allowed disabled:opacity-50"
    >
      <Trash2 size={16} />
    </button>
  );
}
