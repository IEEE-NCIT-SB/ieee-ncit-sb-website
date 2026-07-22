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
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { z } from "zod";

type PostFormData = z.infer<typeof insertPostSchema>;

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
        <p className="text-gray-500">Loading...</p>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">
          {isNew ? "Create Post" : "Edit Post"}
        </h1>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              label="Title"
              {...register("title")}
              error={errors.title?.message}
            />

            <Input
              label="Slug"
              {...register("slug")}
              error={errors.slug?.message}
            />

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Content</label>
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

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Excerpt</label>
              <textarea
                {...register("excerpt")}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                rows={3}
                placeholder="Brief summary of the post..."
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Metadata</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Status</label>
              <select
                {...register("status")}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              >
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
              {errors.status && (
                <p className="text-sm text-red-500">{errors.status.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Cover Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImageFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100"
              />
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Tags</label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="Enter tags separated by commas"
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
              />
              <p className="text-xs text-gray-500">e.g., technology, ieee, workshop</p>
            </div>
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/posts")}
          >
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
