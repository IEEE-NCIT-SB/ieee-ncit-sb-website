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
import { FeedbackAlert, PageHeader, Panel, useDashboardFeedback } from "@/components/dashboard";
import { ui } from "@/lib/design";
import type { z } from "zod";

type EventFormData = z.infer<typeof insertEventSchema>;

const { fieldLabel, fieldControl, selectControl, sectionTitle } = ui;

export default function EventFormPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  const isNew = id === "new";
  const { notify } = useDashboardFeedback();

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [coverImageFile, setCoverImageFile] = useState<File | null>(null);
  const [galleryFiles, setGalleryFiles] = useState<FileList | null>(null);
  const [galleryText, setGalleryText] = useState("");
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
          if (!data) {
            setLoadError("This event could not be found. It may have been removed.");
            return;
          }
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
            gallery: Array.isArray(data.gallery) ? data.gallery : null,
          });
          setGalleryText(
            Array.isArray(data.gallery) ? (data.gallery as string[]).join("\n") : "",
          );
        })
        .catch(() => {
          setLoadError("We couldn’t load this event. Check your connection and try again.");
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
      formData.append("gallery", galleryText);
      if (galleryFiles) {
        Array.from(galleryFiles).forEach((file) => formData.append("galleryFiles", file));
      }
      if (data.maxAttendees !== null && data.maxAttendees !== undefined) {
        formData.append("maxAttendees", String(data.maxAttendees));
      }
      formData.append("registrationOpen", String(data.registrationOpen));

      await saveEvent(formData);
      notify({
        variant: "success",
        title: isNew ? "Event created" : "Event updated",
        message: isNew ? "Your event is ready to manage." : "Your event changes have been saved.",
      });
      router.push("/dashboard/events");
    } catch {
      setError("We couldn’t save this event. Your changes are still here; check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl space-y-6" aria-busy="true" aria-live="polite">
        <span className="sr-only">Loading event form</span>
        <div className="space-y-3">
          <div className="h-9 w-56 animate-pulse rounded-lg bg-site-line" />
          <div className="h-5 w-full max-w-lg animate-pulse rounded bg-site-line" />
        </div>
        <Panel padding="md">
          <div className="space-y-5">
            <div className="h-6 w-48 animate-pulse rounded bg-site-line" />
            <div className="h-12 animate-pulse rounded-lg bg-site-tint" />
            <div className="h-12 animate-pulse rounded-lg bg-site-tint" />
            <div className="h-32 animate-pulse rounded-lg bg-site-tint" />
          </div>
        </Panel>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <PageHeader title="Event unavailable" description="This event could not be opened." />
        <FeedbackAlert variant="error" title="We couldn’t load this event" message={loadError} />
        <Button href="/dashboard/events" variant="outline">Back to Events</Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title={isNew ? "Create Event" : "Edit Event"}
        description="Schedule, venue, and registration details for a branch event."
        actions={
          <Button href="/dashboard/events" variant="outline">
            Back
          </Button>
        }
      />

      {error ? <FeedbackAlert variant="error" title="Event not saved" message={error} /> : null}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <Panel padding="md">
          <div className="space-y-6">
            <h2 className={sectionTitle}>Basic information</h2>

            <Input label="Title" {...register("title")} error={errors.title?.message} />

            <Input label="Slug" {...register("slug")} error={errors.slug?.message} />

            <div className="space-y-1.5">
              <label className={fieldLabel}>Description</label>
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
                <p className="text-sm text-status-danger">{errors.description.message}</p>
              )}
            </div>

            <div className="space-y-1.5">
              <label className={fieldLabel}>Short description</label>
              <textarea {...register("shortDescription")} className={fieldControl} rows={3} />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className={fieldLabel}>Category</label>
                <select {...register("category")} className={selectControl}>
                  <option value="workshop">Workshop</option>
                  <option value="seminar">Seminar</option>
                  <option value="competition">Competition</option>
                  <option value="social">Social</option>
                  <option value="other">Other</option>
                </select>
                {errors.category && (
                  <p className="text-sm text-status-danger">{errors.category.message}</p>
                )}
              </div>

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
            </div>
          </div>
        </Panel>

        <Panel padding="md">
          <div className="space-y-6">
            <h2 className={sectionTitle}>Date & location</h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label className={fieldLabel}>Start date</label>
                <input
                  type="datetime-local"
                  {...register("startDate", { valueAsDate: false })}
                  className={fieldControl}
                />
                {errors.startDate && (
                  <p className="text-sm text-status-danger">{errors.startDate.message}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className={fieldLabel}>End date</label>
                <input type="datetime-local" {...register("endDate")} className={fieldControl} />
              </div>
            </div>

            <Input label="Venue" {...register("venue")} placeholder="Online or physical venue" />

            <div className="flex flex-wrap items-center gap-5">
              <label className="flex cursor-pointer items-center gap-2 text-sm text-ieee-navy">
                <input
                  type="checkbox"
                  {...register("isOnline")}
                  className="cursor-pointer rounded border-dash-border text-ieee-blue focus:ring-ieee-cyan"
                />
                Online event
              </label>

              <label className="flex cursor-pointer items-center gap-2 text-sm text-ieee-navy">
                <input
                  type="checkbox"
                  {...register("registrationOpen")}
                  className="cursor-pointer rounded border-dash-border text-ieee-blue focus:ring-ieee-cyan"
                />
                Registration open
              </label>
            </div>

            <Input
              label="Meeting link"
              {...register("meetingLink")}
              placeholder="https://meet.google.com/..."
            />
          </div>
        </Panel>

        <Panel padding="md">
          <div className="space-y-6">
            <h2 className={sectionTitle}>Additional details</h2>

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
              <label className={fieldLabel}>Gallery images</label>
              <p className={ui.fieldHint}>
                Add photos taken at this event. They appear on its public page and in the gallery; team profile portraits are kept separate. Paste Media Library links (one per line) or upload files below.
              </p>
              <textarea
                value={galleryText}
                onChange={(e) => setGalleryText(e.target.value)}
                rows={5}
                placeholder={"https://…/photo-1.jpg\nhttps://…/photo-2.jpg"}
                className={fieldControl}
              />
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) => setGalleryFiles(e.target.files)}
                className={ui.fileControl}
              />
            </div>

            <Input
              label="Max attendees"
              type="number"
              min={0}
              {...register("maxAttendees", { valueAsNumber: true })}
              placeholder="Leave empty for unlimited"
            />
          </div>
        </Panel>

        <div className="flex items-center justify-end gap-3">
          <Button href="/dashboard/events" variant="outline">
            Cancel
          </Button>
          <Button
            type="submit"
            loading={submitting}
            loadingLabel={isNew ? "Creating event…" : "Saving event…"}
          >
            {isNew ? "Create Event" : "Update Event"}
          </Button>
        </div>
      </form>
    </div>
  );
}
