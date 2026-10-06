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
import { FeedbackAlert, PageHeader, Panel, useDashboardFeedback } from "@/components/dashboard";
import { ui } from "@/lib/design";
import type { z } from "zod";

type PostFormData = z.infer<typeof insertPostSchema>;

const { fieldLabel, fieldControl, selectControl, sectionTitle } = ui;

export default function PostFormPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";
  const { notify } = useDashboardFeedback();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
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
          if (!data) {
            setLoadError("This post could not be found. It may have been removed.");
            return;
          }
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
        })
        .catch(() => {
          setLoadError("We couldn’t load this post. Check your connection and try again.");
        })
        .finally(() => setLoading(false));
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
      notify({
        variant: "success",
        title: isNew ? "Post created" : "Post updated",
        message: isNew ? "Your post is ready to edit or publish." : "Your post changes have been saved.",
      });
      router.push("/dashboard/posts");
    } catch {
      setError("We couldn’t save this post. Your changes are still here; check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading post form</span>
        <div className="space-y-3">
          <div className="h-9 w-56 animate-pulse rounded-lg bg-site-line" />
          <div className="h-5 w-full max-w-lg animate-pulse rounded bg-site-line" />
        </div>
        <Panel padding="md">
          <div className="space-y-5">
            <div className="h-6 w-48 animate-pulse rounded bg-site-line" />
            <div className="h-12 animate-pulse rounded-lg bg-site-tint" />
            <div className="h-12 animate-pulse rounded-lg bg-site-tint" />
            <div className="h-40 animate-pulse rounded-lg bg-site-tint" />
          </div>
        </Panel>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader title="Post unavailable" description="This post could not be opened." />
        <FeedbackAlert variant="error" title="We couldn’t load this post" message={loadError} />
        <Button href="/dashboard/posts" variant="outline">Back to Blog Posts</Button>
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

      {error ? <FeedbackAlert variant="error" title="Post not saved" message={error} /> : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Panel padding="md">
          <div className="space-y-6">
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
                <p className="text-sm text-status-danger">{errors.content.message}</p>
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
          <div className="space-y-6">
            <h2 className={sectionTitle}>Metadata</h2>

            <div className="space-y-1.5">
              <label className={fieldLabel}>Status</label>
              <select {...register("status")} className={selectControl}>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
              {errors.status && (
                <p className="text-sm text-status-danger">{errors.status.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className={fieldLabel}>Cover image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImageFile(e.target.files?.[0] || null)}
                className={ui.fileControl}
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
              <p className={ui.fieldHint}>e.g., technology, ieee, workshop</p>
            </div>
          </div>
        </Panel>

        <div className="flex items-center justify-end gap-3">
          <Button href="/dashboard/posts" variant="outline">
            Cancel
          </Button>
          <Button
            type="submit"
            loading={submitting}
            loadingLabel={isNew ? "Creating post…" : "Saving post…"}
          >
            {isNew ? "Create Post" : "Update Post"}
          </Button>
        </div>
      </form>
    </div>
  );
}
