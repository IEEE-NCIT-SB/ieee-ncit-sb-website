"use client";

import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertEventSchema } from "@/lib/validators";
import { saveEvent, getEvent } from "@/lib/actions/events";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import type { z } from "zod";

type EventFormData = z.infer<typeof insertEventSchema>;

export default function EventFormPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";

  const [loading, setLoading] = useState(true);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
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
  } = useForm<EventFormData>({
    resolver: zodResolver(insertEventSchema),
    defaultValues: {
      title: "",
      slug: "",
      description: "",
      shortDescription: "",
      category: "other",
      status: "draft",
      startDate: new Date(),
      endDate: undefined,
      venue: "",
      isOnline: false,
      meetingLink: "",
      coverImage: null,
      maxAttendees: null,
      registrationOpen: false,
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
      getEvent(Number(id))
        .then((data) => {
          if (data) {
            reset({
              title: data.title,
              slug: data.slug,
              description: data.description,
              shortDescription: data.shortDescription || "",
              category: data.category,
              status: data.status,
              startDate: new Date(data.startDate),
              endDate: data.endDate ? new Date(data.endDate) : undefined,
              venue: data.venue || "",
              isOnline: data.isOnline,
              meetingLink: data.meetingLink || "",
              coverImage: data.coverImage || null,
              maxAttendees: data.maxAttendees || null,
              registrationOpen: data.registrationOpen,
            });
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

  async function onSubmit(data: EventFormData) {
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      if (!isNew) formData.append("id", id);
      formData.append("title", data.title);
      formData.append("slug", data.slug || generateSlug(data.title));
      formData.append("description", data.description ?? "");
      if (data.shortDescription) formData.append("shortDescription", data.shortDescription);
      formData.append("category", data.category ?? "other");
      formData.append("status", data.status ?? "draft");
      formData.append("startDate", data.startDate.toISOString());
      if (data.endDate) formData.append("endDate", data.endDate.toISOString());
      if (data.venue) formData.append("venue", data.venue);
      formData.append("isOnline", String(data.isOnline));
      if (data.meetingLink) formData.append("meetingLink", data.meetingLink);
      if (coverImageFile) formData.append("coverImage", coverImageFile);
      if (data.maxAttendees !== null && data.maxAttendees !== undefined) {
        formData.append("maxAttendees", String(data.maxAttendees));
      }
      formData.append("registrationOpen", String(data.registrationOpen));

      await saveEvent(formData);
      router.push("/dashboard/events");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to save event");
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
          {isNew ? "Create Event" : "Edit Event"}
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
              <label className="block text-sm font-medium text-gray-700">Description</label>
              <Controller
                name="description"
                control={control}
                render={({ field }) => (
                  <RichTextEditor
                    content={field.value || ""}
                    onChange={field.onChange}
                    placeholder="Describe the event..."
                  />
                )}
              />
              {errors.description && (
                <p className="text-sm text-red-500">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Short Description</label>
              <textarea
                {...register("shortDescription")}
                className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-gray-400 focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                rows={3}
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">Category</label>
                <select
                  {...register("category")}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                >
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="competition">Competition</option>
                  <option value="social">Social</option>
                  <option value="other">Other</option>
                </select>
                {errors.category && (
                  <p className="text-sm text-red-500">{errors.category.message}</p>
                )}
              </div>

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
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Date & Location</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">Start Date</label>
                <input
                  type="datetime-local"
                  {...register("startDate", { valueAsDate: false })}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
                {errors.startDate && (
                  <p className="text-sm text-red-500">{errors.startDate.message}</p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-sm font-medium text-gray-700">End Date</label>
                <input
                  type="datetime-local"
                  {...register("endDate")}
                  className="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
                />
              </div>
            </div>

            <Input
              label="Venue"
              {...register("venue")}
              placeholder="Online or physical venue"
            />

            <div className="flex items-center gap-4">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  {...register("isOnline")}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Online event
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  {...register("registrationOpen")}
                  className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                />
                Registration open
              </label>
            </div>

            <Input
              label="Meeting Link"
              {...register("meetingLink")}
              placeholder="https://meet.google.com/..."
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Additional Details</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-1">
              <label className="block text-sm font-medium text-gray-700">Cover Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setCoverImageFile(e.target.files?.[0] || null)}
                className="block w-full text-sm text-gray-500 file:mr-4 file:rounded-lg file:border-0 file:bg-primary-50 file:px-4 file:py-2 file:text-sm file:font-medium file:text-primary-700 hover:file:bg-primary-100"
              />
            </div>

            <Input
              label="Max Attendees"
              type="number"
              min={0}
              {...register("maxAttendees", { valueAsNumber: true })}
              placeholder="Leave empty for unlimited"
            />
          </CardContent>
        </Card>

        <div className="flex items-center justify-end gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push("/dashboard/events")}
          >
            Cancel
          </Button>
          <Button type="submit" loading={submitting}>
            {isNew ? "Create Event" : "Update Event"}
          </Button>
        </div>
      </form>
    </div>
  );
}
