"use client";

import { useEffect, useState } from "react";
import { User } from "lucide-react";
import { Input } from "@/components/ui/input";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

/**
 * Team member photo — upload + URL + live preview.
 * File posts as `photoFile`; URL as `photo` (upload wins on save).
 */
export function TeamPhotoField({
  defaultPhoto = "",
  className,
}: {
  defaultPhoto?: string;
  className?: string;
}) {
  const [url, setUrl] = useState(defaultPhoto);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);

  const preview = objectUrl || url;

  useEffect(() => {
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [objectUrl]);

  return (
    <div className={cn("space-y-3", className)}>
      <p className={ui.fieldLabel}>Photo</p>

      <div className="flex items-start gap-4">
        <div
          className={cn(
            "flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-[var(--dash-border)] bg-[var(--dash-muted)]",
          )}
          aria-hidden={!preview}
        >
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- CMS preview of arbitrary URLs / blob
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <User className="h-10 w-10 text-slate-400" strokeWidth={1.5} />
          )}
        </div>

        <div className="min-w-0 flex-1 space-y-3">
          <div>
            <label htmlFor="photoFile" className="sr-only">
              Upload photo
            </label>
            <input
              id="photoFile"
              type="file"
              name="photoFile"
              accept="image/*"
              className={ui.fileControl}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (objectUrl) URL.revokeObjectURL(objectUrl);
                if (file) {
                  const next = URL.createObjectURL(file);
                  setObjectUrl(next);
                } else {
                  setObjectUrl(null);
                }
              }}
            />
            <p className={ui.fieldHint}>JPG, PNG, or WebP. Upload replaces the URL on save.</p>
          </div>

          <div>
            <label htmlFor="photo" className={ui.fieldLabel}>
              Or photo URL
            </label>
            <Input
              id="photo"
              name="photo"
              value={url}
              placeholder="https://…"
              onChange={(e) => {
                setUrl(e.target.value);
                if (objectUrl) {
                  URL.revokeObjectURL(objectUrl);
                  setObjectUrl(null);
                }
              }}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
