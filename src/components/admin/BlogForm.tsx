"use client";

import { createBlog, updateBlog } from "@/actions/blog";
import MDEditor from "@uiw/react-md-editor";
import { Edit, Eye } from "lucide-react";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Category {
  id: string;
  name: string;
}
interface BlogFormProps {
  categories: Category[];

  initialData?: {
    title: string;
    slug: string;
    description: string;
    metaTitle?: string;
    metaDescription?: string;
    categoryId: string;
    coverImage: string;
    content: string;
    featured: boolean;
    status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
    originalPublishedAt?: string;
  };
}

export default function BlogForm({ categories, initialData }: BlogFormProps) {
  const [title, setTitle] = useState(initialData?.title ?? "");
  const [slug, setSlug] = useState(initialData?.slug ?? "");
  const [description, setDescription] = useState(initialData?.description ?? "");
  const [categoryId, setCategoryId] = useState(initialData?.categoryId ?? "");
  const [coverImage, setCoverImage] = useState(initialData?.coverImage ?? "");
  const [content, setContent] = useState(initialData?.content ?? "");
  const [featured, setFeatured] = useState(initialData?.featured ?? false);
  const [status, setStatus] = useState<"DRAFT" | "PUBLISHED" | "ARCHIVED">(
    initialData?.status ?? "DRAFT"
  );
  const [metaTitle, setMetaTitle] = useState(initialData?.metaTitle ?? "");

  const [metaDescription, setMetaDescription] = useState(initialData?.metaDescription ?? "");
  const [originalPublishedAt, setOriginalPublishedAt] = useState(
    initialData?.originalPublishedAt ?? ""
  );
  const [isPreview, setIsPreview] = useState(false);

  const selectedCategory = categories.find(category => category.id === categoryId);
  const [uploading, setUploading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const router = useRouter();
  const isEditMode = !!initialData;

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;

    setTitle(value);

    setSlug(
      value
        .toLowerCase()
        .trim()
        .replace(/[^\w\s-]/g, "")
        .replace(/\s+/g, "-")
    );
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!title.trim()) {
      newErrors.title = "Title is required";
    }

    if (!slug.trim()) {
      newErrors.slug = "Slug is required";
    }

    if (!description.trim()) {
      newErrors.description = "Description is required";
    }

    if (!categoryId) {
      newErrors.categoryId = "Please select a category";
    }

    if (!content.trim()) {
      newErrors.content = "Content is required";
    }

    setErrors(newErrors);

    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      if (isEditMode) {
        await updateBlog(initialData.slug, {
          title,
          slug,
          description,
          metaTitle,
          metaDescription,
          content,
          categoryId,
          coverImage,
          featured,
          status,
          originalPublishedAt,
        });
      } else {
        await createBlog({
          title,
          slug,
          description,
          metaTitle,
          metaDescription,
          content,
          categoryId,
          coverImage,
          featured,
          status,
          originalPublishedAt,
        });
      }

      router.push("/admin/blogs");
      router.refresh();
    } catch (error: any) {
      console.error(error);
      if (error.code === "P2002") {
        setErrors({
          slug: "A blog with this slug already exists",
        });
        return;
      }
    }
  };

  const handleSaveDraft = async () => {
    setStatus("DRAFT");

    if (!validateForm()) {
      return;
    }

    try {
      if (isEditMode) {
        await updateBlog(initialData.slug, {
          title,
          slug,
          description,
          metaTitle,
          metaDescription,
          content,
          categoryId,
          coverImage,
          featured,
          status: "DRAFT",
          originalPublishedAt,
        });
      } else {
        await createBlog({
          title,
          slug,
          description,
          metaTitle,
          metaDescription,
          content,
          categoryId,
          coverImage,
          featured,
          status: "DRAFT",
          originalPublishedAt,
        });
      }

      router.push("/admin/blogs");
      router.refresh();
    } catch (error) {
      console.error(error);
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    try {
      setUploading(true);

      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });

      if (!response.ok) {
        throw new Error("Image upload failed");
      }

      const data = await response.json();
      setCoverImage(data.url);
    } catch (error) {
      console.error("Image upload error:", error);
      setErrors(prev => ({
        ...prev,
        coverImage: "Failed to upload image. Please try again.",
      }));
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      {/* Basic Information */}
      <div className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-semibold">Blog Information</h2>

        <div className="grid gap-6">
          <div>
            <label className="mb-2 block font-medium">Title</label>

            <input
              value={title}
              onChange={handleTitleChange}
              placeholder="React Native Performance Tips"
              className="w-full rounded-lg border p-3"
            />
            {errors.title && <p className="mt-1 text-sm text-red-500">{errors.title}</p>}
          </div>

          <div>
            <label className="mb-2 block font-medium">Slug</label>

            <input
              value={slug}
              onChange={e => setSlug(e.target.value)}
              placeholder="react-native-performance-tips"
              className="w-full rounded-lg border p-3"
            />
            {errors.slug && <p className="mt-1 text-sm text-red-500">{errors.slug}</p>}
          </div>

          <div>
            <label className="mb-2 block font-medium">Description</label>

            <textarea
              rows={3}
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="Short summary of the blog post"
              className="w-full rounded-lg border p-3"
            />
            {errors.description && (
              <p className="mt-1 text-sm text-red-500">{errors.description}</p>
            )}
          </div>

          <div>
            <label className="mb-2 block font-medium">Category</label>

            <select
              value={categoryId}
              onChange={e => setCategoryId(e.target.value)}
              className="w-full rounded-lg border p-3"
            >
              <option value="">Select Category</option>

              {categories.map(category => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {errors.categoryId && <p className="mt-1 text-sm text-red-500">{errors.categoryId}</p>}
          </div>
        </div>
      </div>

      {/* Cover Image */}
      <div className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-semibold">Cover Image</h2>

        <input type="file" accept="image/*" onChange={handleImageUpload} />
        {uploading && <p className="mt-2 text-sm">Uploading image...</p>}
        {coverImage && (
          <div className="mt-6 overflow-hidden rounded-xl border">
            <div className="relative h-72 w-full">
              <Image src={coverImage} alt="Cover Preview" fill className="object-cover" />
            </div>
          </div>
        )}
      </div>

      {/* Blog Content / Preview */}
      <div className="rounded-xl border border-border p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-4">
          <h2 className="text-lg font-semibold text-foreground">Content</h2>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsPreview(false)}
              className={`flex items-center gap-2 rounded-lg border px-2 py-1 text-sm font-medium transition-colors ${
                !isPreview
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <Edit size={16} aria-label="Edit blog content" />
              Edit
            </button>

            <button
              type="button"
              onClick={() => setIsPreview(true)}
              className={`flex items-center gap-2 rounded-lg border px-2 py-1 text-sm font-medium transition-colors ${
                isPreview
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border text-muted-foreground hover:bg-muted"
              }`}
            >
              <Eye size={16} />
              Preview
            </button>
          </div>
        </div>

        {!isPreview ? (
          <>
            <MDEditor
              value={content}
              onChange={value => setContent(value || "")}
              preview="edit"
              height={700}
            />

            {errors.content && <p className="mt-1 text-sm text-red-500">{errors.content}</p>}
          </>
        ) : (
          <article className="mx-auto max-w-4xl">
            {coverImage && (
              <div className="relative mb-8 aspect-video overflow-hidden rounded-xl">
                <Image src={coverImage} alt={title || "Blog cover"} fill className="object-cover" />
              </div>
            )}

            {selectedCategory && (
              <p className="mb-4 text-sm font-semibold text-primary">{selectedCategory.name}</p>
            )}

            <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              {title || "Blog title"}
            </h1>

            <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
              {description || "Blog description"}
            </p>

            <div className="my-8 border-t border-border" />

            <div className="prose prose-lg max-w-none dark:prose-invert prose-headings:text-foreground prose-p:text-foreground prose-li:text-foreground prose-blockquote:text-muted-foreground prose-a:text-primary prose-strong:text-foreground prose-code:text-primary prose-pre:bg-muted prose-pre:text-foreground">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {content || "Your blog content will appear here."}
              </ReactMarkdown>
            </div>
          </article>
        )}
      </div>
      <div className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-semibold">SEO Settings</h2>

        <div className="grid gap-6">
          <div>
            <label className="mb-2 block font-medium">Meta Title</label>

            <input
              value={metaTitle}
              onChange={e => setMetaTitle(e.target.value)}
              placeholder="SEO title for search engines"
              className="w-full rounded-lg border p-3"
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Meta Description</label>

            <textarea
              rows={4}
              value={metaDescription}
              onChange={e => setMetaDescription(e.target.value)}
              placeholder="SEO description for search engines"
              className="w-full rounded-lg border p-3"
            />
          </div>
        </div>
      </div>
      <div>
        <label className="mb-2 block font-medium">Original Published Date</label>

        <input
          type="date"
          value={originalPublishedAt}
          onChange={e => setOriginalPublishedAt(e.target.value)}
          className="w-full rounded-lg border p-3"
        />

        <p className="mt-1 text-sm text-gray-500">
          Use this when migrating an article previously published elsewhere.
        </p>
      </div>
      {/* Publishing */}
      <div className="rounded-xl border p-6">
        <h2 className="mb-6 text-xl font-semibold">Publishing Options</h2>

        <div className="flex flex-wrap gap-8">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={featured}
              onChange={e => setFeatured(e.target.checked)}
            />

            <span>Featured Post</span>
          </label>

          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={status === "PUBLISHED"}
              onChange={e => setStatus(e.target.checked ? "PUBLISHED" : "DRAFT")}
            />

            <span>Published</span>
          </label>
        </div>
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-4">
        <button type="button" className="rounded-lg border px-6 py-3" onClick={handleSaveDraft}>
          Save Draft
        </button>

        <button type="submit" className="rounded-lg border px-6 py-3 font-medium">
          {isEditMode ? "Update Blog" : "Publish Blog"}
        </button>
      </div>
    </form>
  );
}
