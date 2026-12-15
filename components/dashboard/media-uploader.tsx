"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  CircleAlert,
  FileWarning,
  LoaderCircle,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";
import {
  CLIENT_MAX_ORIGINAL_BYTES,
  UPLOAD_CONCURRENCY,
  processImageFile,
  runWithConcurrency,
  validateImageFileInput,
} from "@/lib/media-upload";
import { useDashboardFeedback } from "./feedback";

type ItemStatus = "queued" | "processing" | "uploading" | "done" | "failed";

type UploadItem = {
  id: string;
  file: File;
  previewUrl: string | null;
  status: ItemStatus;
  progress: number;
  error: string | null;
  outputBytes: number | null;
  /** Failed validation before sending; retrying would never help. */
  rejected?: boolean;
};

type UploadOutcome = { ok: true } | { ok: false; error: string };

let fallbackId = 0;
function newItemId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) return crypto.randomUUID();
  fallbackId += 1;
  return `upload-${Date.now()}-${fallbackId}`;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

/** POST one file to /api/media with upload progress; never rejects. */
function uploadOneFile(
  file: File,
  alt: string,
  folder: string,
  onProgress: (percent: number) => void,
): Promise<UploadOutcome> {
  return new Promise((resolve) => {
    const body = new FormData();
    body.append("file", file);
    body.append("alt", alt);
    body.append("folder", folder);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/media");
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && event.total > 0) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };
    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        resolve({ ok: true });
        return;
      }
      let message = `Upload failed (HTTP ${xhr.status}).`;
      try {
        const parsed = JSON.parse(xhr.responseText) as { error?: string };
        if (parsed.error) message = parsed.error;
      } catch {
        // Keep the HTTP-status message.
      }
      resolve({ ok: false, error: message });
    };
    xhr.onerror = () => resolve({ ok: false, error: "Network error — the upload did not reach the server." });
    xhr.onabort = () => resolve({ ok: false, error: "Upload cancelled." });
    xhr.send(body);
  });
}

function Thumb({ item }: { item: UploadItem }) {
  const [broken, setBroken] = useState(false);
  if (!item.previewUrl || broken) {
    return (
      <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-brand-50 text-ieee-blue" aria-hidden="true">
        <FileWarning className="h-6 w-6" />
      </span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={item.previewUrl}
      alt=""
      onError={() => setBroken(true)}
      className="h-16 w-16 shrink-0 rounded-lg bg-brand-50 object-cover"
    />
  );
}

const STATUS_LABEL: Record<ItemStatus, string> = {
  queued: "Queued",
  processing: "Processing on your device",
  uploading: "Uploading",
  done: "Uploaded",
  failed: "Failed",
};

/**
 * Media Library uploader: pick or drop many photos, resize/re-encode each on
 * the user's device, then upload one file per request (max 3 at a time) to
 * POST /api/media. Every file settles on its own — failures keep their real
 * error, can be retried, and never block the files that did upload.
 */
export function MediaUploader() {
  const router = useRouter();
  const { notify } = useDashboardFeedback();
  const inputRef = useRef<HTMLInputElement>(null);
  const [items, setItems] = useState<UploadItem[]>([]);
  const [alt, setAlt] = useState("");
  const [folder, setFolder] = useState("general");
  const [running, setRunning] = useState(false);
  const [dragging, setDragging] = useState(false);
  const itemsRef = useRef<UploadItem[]>([]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(
    () => () => {
      for (const item of itemsRef.current) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
    },
    [],
  );

  const updateItem = useCallback((id: string, patch: Partial<UploadItem>) => {
    setItems((current) =>
      current.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  }, []);

  const addFiles = useCallback((files: Iterable<File>) => {
    const incoming: UploadItem[] = [];
    for (const file of files) {
      const validation = validateImageFileInput(file, { maxBytes: CLIENT_MAX_ORIGINAL_BYTES });
      if (!validation.ok) {
        incoming.push({
          id: newItemId(),
          file,
          previewUrl: null,
          status: "failed",
          progress: 0,
          error: validation.error,
          outputBytes: null,
          rejected: true,
        });
        continue;
      }
      incoming.push({
        id: newItemId(),
        file,
        previewUrl: URL.createObjectURL(file),
        status: "queued",
        progress: 0,
        error: null,
        outputBytes: null,
      });
    }
    if (incoming.length > 0) setItems((current) => [...current, ...incoming]);
  }, []);

  const removeItem = useCallback((item: UploadItem) => {
    if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
    setItems((current) => current.filter((candidate) => candidate.id !== item.id));
  }, []);

  const clearUploaded = useCallback(() => {
    setItems((current) => {
      for (const item of current) {
        if (item.status === "done" && item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
      return current.filter((item) => item.status !== "done");
    });
  }, []);

  const uploadItem = useCallback(
    async (item: UploadItem): Promise<UploadOutcome> => {
      updateItem(item.id, { status: "processing", progress: 0, error: null });
      let sendFile = item.file;
      try {
        const processed = await processImageFile(item.file);
        sendFile = processed.file;
        updateItem(item.id, { outputBytes: processed.outputBytes });
      } catch (error) {
        const message = error instanceof Error ? error.message : "Could not prepare this image on your device.";
        updateItem(item.id, { status: "failed", error: message });
        return { ok: false, error: message };
      }

      updateItem(item.id, { status: "uploading", progress: 0 });
      const outcome = await uploadOneFile(sendFile, alt, folder, (percent) =>
        updateItem(item.id, { progress: percent }),
      );
      if (outcome.ok) {
        updateItem(item.id, { status: "done", progress: 100, error: null });
      } else {
        updateItem(item.id, { status: "failed", error: outcome.error });
      }
      return outcome;
    },
    [alt, folder, updateItem],
  );

  const startUpload = useCallback(
    async (targets: UploadItem[]) => {
      const pending = targets.filter(
        (item) => !item.rejected && (item.status === "queued" || item.status === "failed"),
      );
      if (pending.length === 0 || running) return;

      setRunning(true);
      try {
        const results = await runWithConcurrency(pending, UPLOAD_CONCURRENCY, uploadItem);
        const succeeded = results.filter((r) => r.status === "fulfilled" && r.value.ok).length;
        const firstFailure = results.find(
          (r): r is Extract<typeof r, { status: "fulfilled" }> =>
            r.status === "fulfilled" && !r.value.ok,
        );
        const failedCount = pending.length - succeeded;

        // Always refresh: files that saved must show even when others failed.
        router.refresh();

        if (failedCount === 0) {
          notify({
            variant: "success",
            title: "Images uploaded",
            message: `${succeeded} ${succeeded === 1 ? "image is" : "images are"} now available in your library.`,
          });
        } else if (succeeded > 0) {
          notify({
            variant: "error",
            title: "Some images could not be uploaded",
            message: `${succeeded} uploaded, ${failedCount} failed. ${firstFailure && !firstFailure.value.ok ? firstFailure.value.error : ""}`.trim(),
          });
        } else {
          notify({
            variant: "error",
            title: "Upload failed",
            message:
              firstFailure && !firstFailure.value.ok
                ? firstFailure.value.error
                : "None of the images could be uploaded. Check the files and try again.",
          });
        }
      } finally {
        setRunning(false);
      }
    },
    [notify, router, running, uploadItem],
  );

  const counts = {
    queued: items.filter((i) => i.status === "queued").length,
    active: items.filter((i) => i.status === "processing" || i.status === "uploading").length,
    done: items.filter((i) => i.status === "done").length,
    failed: items.filter((i) => i.status === "failed").length,
  };
  const hasPending =
    counts.queued > 0 || items.some((i) => i.status === "failed" && !i.rejected);

  return (
    <div className="space-y-5">
      <h2 className={ui.sectionTitle}>Upload images</h2>

      <div
        role="button"
        tabIndex={0}
        aria-label="Choose images to upload, or drop image files here"
        onClick={() => inputRef.current?.click()}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          addFiles(event.dataTransfer.files);
        }}
        className={cn(
          "cursor-pointer rounded-xl border-2 border-dashed px-4 py-8 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan",
          dragging
            ? "border-ieee-blue bg-brand-50"
            : "border-site-ink/25 bg-white hover:border-ieee-blue hover:bg-brand-50/60",
        )}
      >
        <Upload className="mx-auto h-8 w-8 text-ieee-blue" aria-hidden="true" />
        <p className="mt-3 font-medium text-ieee-navy">
          Drag photos here, or choose files
        </p>
        <p className={cn(ui.fieldHint, "mx-auto mt-1 max-w-md")}>
          JPEG, PNG, WebP, AVIF, or HEIC up to 25 MB each. Photos are resized
          on your device first, so uploads stay small.
        </p>
      </div>
      <input
        ref={inputRef}
        type="file"
        multiple
        accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif,.heic,.heif"
        className="sr-only"
        aria-label="Images to upload"
        onChange={(event) => {
          addFiles(event.target.files ?? []);
          event.target.value = "";
        }}
      />

      {items.length > 0 ? (
        <ul className="space-y-3" aria-label="Files to upload">
          {items.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-3 rounded-xl border border-dash-border bg-white p-3"
            >
              <Thumb item={item} />
              <div className="min-w-0 flex-1 space-y-1">
                <p className="truncate text-sm font-medium text-ieee-navy">{item.file.name}</p>
                <p className="text-sm text-site-muted">
                  {formatBytes(item.file.size)}
                  {item.outputBytes !== null && item.outputBytes !== item.file.size
                    ? ` → ${formatBytes(item.outputBytes)} after resizing on your device`
                    : ""}
                </p>
                <p
                  className={cn(
                    "flex items-center gap-1.5 text-sm font-medium",
                    item.status === "done" && "text-status-success-strong",
                    item.status === "failed" && "text-status-danger",
                    (item.status === "queued" || item.status === "processing" || item.status === "uploading") &&
                      "text-site-muted",
                  )}
                  aria-live="polite"
                >
                  {item.status === "done" ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : item.status === "failed" ? (
                    <CircleAlert className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : item.status === "processing" || item.status === "uploading" ? (
                    <LoaderCircle className="h-4 w-4 shrink-0 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                  ) : null}
                  {STATUS_LABEL[item.status]}
                  {item.status === "uploading" ? ` ${item.progress}%` : ""}
                </p>
                {item.status === "uploading" ? (
                  <div
                    role="progressbar"
                    aria-valuenow={item.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Uploading ${item.file.name}`}
                    className="h-2 w-full max-w-xs overflow-hidden rounded-full bg-brand-100"
                  >
                    <div
                      className="h-full rounded-full bg-ieee-blue transition-[width] duration-150"
                      style={{ width: `${item.progress}%` }}
                    />
                  </div>
                ) : null}
                {item.status === "failed" && item.error ? (
                  <p className="text-sm text-status-danger">{item.error}</p>
                ) : null}
              </div>
              <div className="flex shrink-0 flex-col gap-1">
                {item.status === "failed" && !item.rejected ? (
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={running}
                    onClick={() => void startUpload([item])}
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    Retry
                  </Button>
                ) : null}
                {item.status === "queued" || item.status === "failed" ? (
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={running}
                    onClick={() => removeItem(item)}
                    aria-label={`Remove ${item.file.name}`}
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                    Remove
                  </Button>
                ) : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      <p className="text-sm text-site-muted" aria-live="polite">
        {items.length === 0
          ? "No files selected yet."
          : `${counts.done} uploaded · ${counts.failed} failed · ${counts.queued + counts.active} waiting`}
      </p>

      <div className="flex flex-wrap items-end gap-4">
        <div className="min-w-[200px] flex-1">
          <Input label="Alt text" value={alt} onChange={(e) => setAlt(e.target.value)} placeholder="Describe the image" />
        </div>
        <div className="w-40 min-w-[120px]">
          <Input label="Folder" value={folder} onChange={(e) => setFolder(e.target.value)} />
        </div>
        <Button
          onClick={() => void startUpload(items)}
          disabled={!hasPending || running}
          loading={running}
          loadingLabel="Uploading…"
        >
          Upload photos
        </Button>
        {counts.done > 0 && !running ? (
          <Button variant="ghost" onClick={clearUploaded}>
            Clear uploaded
          </Button>
        ) : null}
      </div>
    </div>
  );
}
