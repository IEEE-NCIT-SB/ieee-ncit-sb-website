"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import { Image as ImageIcon, ChevronLeft, ChevronRight, X, Calendar } from "lucide-react";
import { useTrack } from "@/lib/analytics";
import { ui } from "@/lib/design";
import { cn } from "@/lib/utils";

interface GalleryEvent {
  id: number;
  title: string;
  slug: string;
  gallery: string[] | null;
  startDate: Date;
}

export function GalleryClient({ events }: { events: GalleryEvent[] }) {
  const [selectedYear, setSelectedYear] = useState<string>("All");
  const [selectedEventName, setSelectedEventName] = useState<string>("All");
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const lightboxOpen = lightboxIndex !== null;
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const track = useTrack();

  // gallery_open — once when the gallery page is viewed.
  useEffect(() => {
    track({ name: "gallery_open", props: {} });
  }, [track]);

  const allImages = events.flatMap((e) => {
    const imagesList = (e.gallery || []).filter(
      (image) => !/(?:^|\/)images\/team\//i.test(image.split(/[?#]/, 1)[0]),
    );
    const year = new Intl.DateTimeFormat("en", {
      timeZone: "Asia/Kathmandu",
      year: "numeric",
    }).format(new Date(e.startDate));
    return imagesList.map((img) => ({
      imageUrl: img,
      eventName: e.title,
      eventSlug: e.slug,
      year,
    }));
  });

  const years = ["All", ...Array.from(new Set(allImages.map((img) => img.year))).sort((a, b) => b.localeCompare(a))];

  const eventNames = ["All", ...Array.from(new Set(allImages.map((img) => img.eventName)))];

  const filteredGallery = allImages.filter((img) => {
    if (selectedYear !== "All" && img.year !== selectedYear) return false;
    if (selectedEventName !== "All" && img.eventName !== selectedEventName) return false;
    return true;
  });

  const handlePrev = useCallback(() => {
    if (filteredGallery.length === 0) return;
    setLightboxIndex((idx) => (idx === null ? null : idx === 0 ? filteredGallery.length - 1 : idx - 1));
  }, [filteredGallery.length]);

  const handleNext = useCallback(() => {
    if (filteredGallery.length === 0) return;
    setLightboxIndex((idx) => (idx === null ? null : idx === filteredGallery.length - 1 ? 0 : idx + 1));
  }, [filteredGallery.length]);

  useEffect(() => {
    if (!lightboxOpen) return;
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "Escape") {
        e.preventDefault();
        setLightboxIndex(null);
      } else if (e.key === "Tab") {
        const controls = dialogRef.current?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], [tabindex]:not([tabindex="-1"])',
        );
        if (!controls?.length) return;
        const first = controls[0];
        const last = controls[controls.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      const restoreTarget = triggerRef.current ?? previousFocus;
      if (restoreTarget?.isConnected) restoreTarget.focus();
    };
  }, [lightboxOpen, handlePrev, handleNext]);

  useEffect(() => {
    if (lightboxIndex !== null && lightboxIndex >= filteredGallery.length) setLightboxIndex(null);
  }, [lightboxIndex, filteredGallery.length]);

  return (
    <div className="min-h-screen w-full bg-body">
      <section className="py-8 sm:py-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-site-line bg-site-tint/60 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <p className="flex shrink-0 items-center gap-2 whitespace-nowrap text-base font-semibold text-site-ink" aria-live="polite">
              <ImageIcon className="h-5 w-5 text-ieee-blue" aria-hidden="true" />
              {filteredGallery.length} {filteredGallery.length === 1 ? "photo" : "photos"}
            </p>

            <div className="grid w-full grid-cols-1 gap-3 sm:flex sm:w-auto sm:flex-wrap sm:items-end sm:gap-4">
              <label className="flex flex-col gap-1 sm:min-w-36">
                <span className="text-sm font-semibold text-site-muted">Year</span>
                <select
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(e.target.value);
                    setSelectedEventName("All");
                  }}
                  className={cn(ui.selectControl, "h-11 font-medium text-ieee-navy")}
                >
                  <option value="All">All Years</option>
                  {years
                    .filter((y) => y !== "All")
                    .map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                </select>
              </label>

              <label className="flex flex-col gap-1 sm:min-w-64">
                <span className="text-sm font-semibold text-site-muted">Event</span>
                <select
                  value={selectedEventName}
                  onChange={(e) => setSelectedEventName(e.target.value)}
                  className={cn(ui.selectControl, "h-11 max-w-full font-medium text-ieee-navy")}
                >
                  <option value="All">All events</option>
                  {eventNames
                    .filter((ev) => ev !== "All")
                    .map((ev) => (
                      <option key={ev} value={ev}>
                        {ev}
                      </option>
                    ))}
                </select>
              </label>
            </div>
          </div>

          {filteredGallery.length === 0 ? (
            <div className="rounded-2xl border border-site-line bg-white p-8 text-center shadow-2xs sm:p-10">
              <ImageIcon className="mx-auto mb-2 h-8 w-8 text-site-muted/70" />
              <h2 className="font-display text-xl font-bold text-site-ink">
                {allImages.length === 0 ? "No event photos are published yet" : "No photos match these filters"}
              </h2>
              <p className="mx-auto mt-2 max-w-lg text-base leading-relaxed text-site-muted">
                {allImages.length === 0
                  ? "Event albums will appear here when officers publish photos with an event."
                  : "Choose a different year or event to see more photos."}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 md:grid-cols-3">
              {filteredGallery.map((img, idx) => (
                <figure
                  key={`${img.eventSlug}-${idx}`}
                  className="overflow-hidden rounded-xl border border-site-line bg-white shadow-2xs transition-[border-color,box-shadow] duration-150 hover:border-ieee-blue/50 hover:shadow-sm motion-reduce:transition-none"
                >
                  <button
                    ref={triggerRef}
                    type="button"
                    onClick={(event) => {
                      triggerRef.current = event.currentTarget;
                      setLightboxIndex(idx);
                      track({ name: "lightbox_open", props: { slug: img.eventSlug } });
                    }}
                    aria-label={`View photo ${idx + 1} from ${img.eventName}`}
                    className="group relative block aspect-[4/3] w-full cursor-pointer overflow-hidden bg-site-tint text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={img.imageUrl}
                      alt=""
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ieee-navy/90 to-transparent px-4 pb-3 pt-10 text-left text-base font-semibold text-white break-words">
                      {img.eventName}
                    </span>
                  </button>
                  <figcaption className="flex items-center justify-between gap-3 px-3 py-2 text-sm text-site-muted">
                    <span className="min-w-0 truncate">{img.eventName}</span>
                    <span className="shrink-0">{img.year}</span>
                  </figcaption>
                </figure>
              ))}
            </div>
          )}

          {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
            <div
              ref={dialogRef}
              role="dialog"
              aria-modal="true"
              aria-label={`Photo viewer: ${filteredGallery[lightboxIndex].eventName}`}
              tabIndex={-1}
              className="fixed inset-0 z-50 flex animate-fadeIn flex-col justify-between bg-site-ink/95 p-4 sm:p-6"
            >
              <div className="z-10 flex items-center justify-between border-b border-white/10 pb-3 text-white">
                <h2 className="min-w-0 truncate pr-4 text-base font-semibold sm:text-lg">
                  {filteredGallery[lightboxIndex].eventName}
                  <span className="ml-2 text-sm font-normal text-white/80">
                    Photo {lightboxIndex + 1} of {filteredGallery.length}
                  </span>
                </h2>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setLightboxIndex(null)}
                  aria-label="Close photo viewer"
                  className="inline-flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white/10 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative my-auto flex max-h-[75vh] flex-grow items-center justify-between">
                <button
                  type="button"
                  aria-label="Previous photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  className="absolute left-2 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-ieee-navy/85 text-white shadow-lg transition-colors hover:bg-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan sm:left-4"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <div className="flex h-full w-full items-center justify-center p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={filteredGallery[lightboxIndex].imageUrl}
                    alt={`${filteredGallery[lightboxIndex].eventName}, photo ${lightboxIndex + 1}`}
                    className="max-h-[70vh] max-w-full rounded-lg border border-white/10 object-contain shadow-2xl"
                  />
                </div>

                <button
                  type="button"
                  aria-label="Next photo"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  className="absolute right-2 z-20 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-white/30 bg-ieee-navy/85 text-white shadow-lg transition-colors hover:bg-ieee-blue focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ieee-cyan sm:right-4"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>

              <div className="z-10 mx-auto w-full max-w-2xl border-t border-white/20 pt-3 text-center text-white">
                <p className="flex items-center justify-center gap-1.5 text-sm text-white/80">
                  <Calendar className="h-4 w-4" />
                  <span>{filteredGallery[lightboxIndex].year}</span>
                </p>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
