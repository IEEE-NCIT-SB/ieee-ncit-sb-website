"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPostSchema } from "@/lib/validators";
import { savePost, getPost } from "@/lib/actions/posts";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader, Panel } from "@/components/dashboard";
import type { z } from "zod";

type PostFormData = z.infer<typeof insertPostSchema>;

const fieldLabel = "block text-sm font-medium text-ieee-navy";
const fieldControl =
  "block w-full cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-slate-400 focus:cursor-text focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan";
const selectControl =
  "block w-full cursor-pointer rounded-lg border border-[var(--dash-border)] bg-white px-3 py-2 text-sm shadow-sm transition-colors focus:border-ieee-cyan focus:outline-none focus:ring-1 focus:ring-ieee-cyan";
const sectionTitle = "font-display text-base font-semibold text-ieee-navy";

export default function PostFormPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";

  const [loading, setLoading] = useState(true);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [tagsInput, setTagsInput] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    control,
    reset,
    setValue,
    watch,
    formState: { errors },
  } = useForm<PostFormData>({
    resolver: zodResolver(insertPostSchema),
    defaultValues: {
      title: "",
      slug: "",
      content: "",
      excerpt: "",
      coverImage: null,
      status: "draft",
    },
  });

  const title = watch("title");
  useEffect(() => {
    if (isNew) {
      setValue("slug", generateSlug(title));
    }
  }, [title, isNew, setValue]);

  useEffect(() => {
    if (!isNew) {
      getPost(Number(id))
        .then((data) => {
          if (data) {
            reset({
              title: data.title,
              slug: data.slug,
              content: data.content,
              excerpt: data.excerpt || "",
              coverImage: data.coverImage || null,
              status: data.status,
            });
            if (data.tags) {
              setTagsInput(data.tags.map((t: { name: string }) => t.name).join(", "));
            }
          }
          setLoading(false);
        })
        .catch(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, [id, isNew, reset]);

  function generateSlug(title: string) {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 200);
  }

  async function onSubmit(data: PostFormData) {
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      if (!isNew) formData.append("id", id);
      formData.append("title", data.title);
      formData.append("slug", data.slug || generateSlug(data.title));
      formData.append("content", data.content);
      if (data.excerpt) formData.append("excerpt", data.excerpt);
      formData.append("status", data.status ?? "draft");
      if (coverImageFile) formData.append("coverImage", coverImageFile);
      formData.append("tags", tagsInput);

      await savePost(formData);
      router.push("/dashboard/posts");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save post");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-slate-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={isNew ? "Create Post" : "Edit Post"}
        description="Write and publish a blog post for the public site."
        actions={
          <Button href="/dashboard/posts" variant="outline">
            Back
          </Button>
        }
      />

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Panel padding="md">
          <div className="space-y-5">
            <h2 className={sectionTitle}>Basic information</h2>

            <Input label="Title" {...register("title")} error={errors.title?.message} />

            <Input label="Slug" {...register("slug")} error={errors.slug?.message} />

            <div className="space-y-1.5">
              <label className={fieldLabel}>Content</label>
              <Controller
                name="content"
                control={control}
                render={({ field }) => (
                  <RichTextEditor
                    content={field.value || ""}
                    onChange={field.onChange}
                    placeholder="Write your post content..."
                  />
                )}
              />
              {errors.content && (
                <p className="text-sm text-red-500">{errors.content.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className={fieldLabel}>Excerpt</label>
              <textarea
                {...register("excerpt")}
                className={fieldControl}
                rows={3}
                placeholder="Brief summary of the post..."
              />
            </div>
          </div>
        </Panel>

        <Panel padding="md">
          <div className="space-y-5">
            <h2 className={sectionTitle}>Metadata</h2>

            <div className="space-y-1.5">
              <label className={fieldLabel}>Status</label>
              <select {...register("status")} className={selectControl}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
              {errors.status && (
                <p className="text-sm text-red-500">{errors.status.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className={fieldLabel}>Cover image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImageFile(e.target.files?.[0] || null)}
                className="block w-full cursor-pointer text-sm text-slate-500 file:mr-4 file:cursor-pointer file:rounded-lg file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-ieee-blue hover:file:bg-brand-100"
              />
            </div>

            <div className="space-y-1.5">
              <label className={fieldLabel}>Tags</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Enter tags separated by commas"
                className={fieldControl}
              />
              <p className="text-xs text-slate-500">e.g., technology, ieee, workshop</p>
            </div>
          </div>
        </Panel>

        <div className="flex items-center justify-end gap-3">
          <Button href="/dashboard/posts" variant="outline">
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isNew ? "Create Post" : "Update Post"}
          </Button>
        </div>
      </form>
    </div>
  );
}
