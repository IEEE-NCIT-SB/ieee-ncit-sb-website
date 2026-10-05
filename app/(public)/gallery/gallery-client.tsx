"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Image as ImageIcon, ChevronLeft, ChevronRight, X, Calendar, Filter } from "lucide-react";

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

  const allImages = events.flatMap((e) => {
    const imagesList = (e.gallery as string[]) || [];
    const year = new Date(e.startDate).getFullYear().toString();
    return imagesList.map((img) => ({
      imageUrl: img,
      eventName: e.title,
      eventSlug: e.slug,
      year,
    }));
  });

  const years = ["All", ...Array.from(new Set(allImages.map((img) => img.year)))].sort((a, b) =>
    b.localeCompare(a),
  );

  const eventNames = ["All", ...Array.from(new Set(allImages.map((img) => img.eventName)))];

  const filteredGallery = allImages.filter((img) => {
    if (selectedYear !== "All" && img.year !== selectedYear) return false;
    if (selectedEventName !== "All" && img.eventName !== selectedEventName) return false;
    return true;
  });

  const handlePrev = useCallback(() => {
    if (lightboxIndex === null || filteredGallery.length === 0) return;
    setLightboxIndex((idx) => (idx === null ? null : idx === 0 ? filteredGallery.length - 1 : idx - 1));
  }, [filteredGallery.length, lightboxIndex]);

  const handleNext = useCallback(() => {
    if (lightboxIndex === null || filteredGallery.length === 0) return;
    setLightboxIndex((idx) => (idx === null ? null : idx === filteredGallery.length - 1 ? 0 : idx + 1));
  }, [filteredGallery.length, lightboxIndex]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, handlePrev, handleNext]);

  return (
    <div className="min-h-screen w-full bg-body">
      <section className="py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto mb-12 max-w-3xl text-center">
            <h1 className="font-display text-4xl font-bold tracking-tight text-ieee-navy sm:text-5xl lg:text-6xl">Photo Gallery</h1>
            <div className="mx-auto my-6 h-1 w-20 rounded bg-ieee-blue" />
            <p className="text-base text-slate-600 sm:text-lg">
              Snapshots of workshops, hackathons, and collaborative projects at NCIT.
            </p>
          </div>

          <div className="mb-10 flex flex-col items-center justify-between gap-4 rounded-2xl border border-stone-200 bg-surface p-5 shadow-sm sm:flex-row">
            <div className="flex items-center space-x-2 font-mono text-xs font-semibold uppercase tracking-wider text-slate-600">
              <ImageIcon className="h-4 w-4 text-ieee-blue" />
              <span>Captured Snaps ({filteredGallery.length})</span>
            </div>

            <div className="flex w-full flex-wrap items-center justify-end gap-3 sm:w-auto">
              <div className="relative select-none">
                <select
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(e.target.value);
                    setSelectedEventName("All");
                  }}
                  className="cursor-pointer appearance-none rounded-xl border border-stone-200 bg-body py-2 pl-3.5 pr-8 text-xs font-semibold text-ieee-navy focus:outline-none focus:ring-1 focus:ring-ieee-blue"
                >
                  <option value="All">All Years</option>
                  {years
                    .filter((y) => y !== "All")
                    .map((y) => (
                      <option key={y} value={y}>
                        Year: {y}
                      </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-600">
                  <Filter className="h-3 w-3" />
                </div>
              </div>

              <div className="relative select-none">
                <select
                  value={selectedEventName}
                  onChange={(e) => setSelectedEventName(e.target.value)}
                  className="max-w-xs cursor-pointer appearance-none rounded-xl border border-stone-200 bg-body py-2 pl-3.5 pr-8 text-xs font-semibold text-ieee-navy focus:outline-none focus:ring-1 focus:ring-ieee-blue"
                >
                  <option value="All">All Event Snaps</option>
                  {eventNames
                    .filter((ev) => ev !== "All")
                    .map((ev) => (
                      <option key={ev} value={ev}>
                        {ev}
                      </option>
                    ))}
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-600">
                  <Filter className="h-3 w-3" />
                </div>
              </div>
            </div>
          </div>

          {filteredGallery.length === 0 ? (
            <div className="mx-auto max-w-md rounded-2xl border border-stone-200 bg-surface p-12 text-center shadow-sm">
              <ImageIcon className="mx-auto mb-2 h-8 w-8 text-stone-300" />
              <p className="text-xs text-slate-600">No media matching this filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3">
              {filteredGallery.map((img, idx) => (
                <div
                  key={`${img.eventSlug}-${idx}`}
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative h-64 cursor-pointer overflow-hidden rounded-2xl border border-stone-200 bg-muted shadow-sm transition-all duration-300 hover:scale-[1.01] hover:shadow-md"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={img.imageUrl}
                    alt={img.eventName}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-0 flex flex-col justify-end bg-gradient-to-t from-stone-950/80 via-stone-950/40 to-transparent p-5 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
                    <span className="mb-2 self-start rounded bg-ieee-blue px-2.5 py-1 text-xs font-bold uppercase tracking-wider text-white">
                      {img.eventName}
                    </span>
                    <p className="line-clamp-2 text-base font-semibold text-white">
                      IEEE Event Capture
                    </p>
                    <p className="mt-1 font-mono text-xs text-stone-200">
                      Academic Year: {img.year}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
            <div className="fixed inset-0 z-50 flex animate-fadeIn flex-col justify-between bg-stone-950/85 p-4 backdrop-blur-sm sm:p-6">
              <div className="z-10 flex items-center justify-between border-b border-white/10 pb-3 text-white">
                <span className="rounded border border-white/20 bg-white/10 px-3 py-1 font-mono text-xs font-bold">
                  IMAGE {lightboxIndex + 1} OF {filteredGallery.length}
                </span>
                <button
                  onClick={() => setLightboxIndex(null)}
                  className="cursor-pointer rounded-full bg-white/10 p-2 text-white transition-colors hover:bg-white/20"
                  title="Close Lightbox"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="relative my-auto flex max-h-[75vh] flex-grow items-center justify-between">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrev();
                  }}
                  className="absolute left-2 z-20 cursor-pointer rounded-full border border-white/20 bg-white/10 p-3 text-white shadow-lg transition-colors hover:bg-white/20 sm:left-4"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                <div className="flex h-full w-full items-center justify-center p-2">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={filteredGallery[lightboxIndex].imageUrl}
                    alt={filteredGallery[lightboxIndex].eventName}
                    className="max-h-[70vh] max-w-full rounded-lg border border-white/10 object-contain shadow-2xl"
                  />
                </div>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNext();
                  }}
                  className="absolute right-2 z-20 cursor-pointer rounded-full border border-white/20 bg-white/10 p-3 text-white shadow-lg transition-colors hover:bg-white/20 sm:right-4"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>

              <div className="z-10 mx-auto w-full max-w-2xl space-y-2 rounded-xl border border-stone-200 bg-white p-5 text-center text-ieee-navy shadow-lg">
                <span className="inline-block rounded-full bg-ieee-blue px-3 py-1 text-xs font-bold uppercase tracking-wider text-white">
                  {filteredGallery[lightboxIndex].eventName}
                </span>
                <p className="text-base font-semibold text-stone-900">Event Photo Documentation</p>
                <div className="flex items-center justify-center space-x-1.5 font-mono text-xs text-slate-600">
                  <Calendar className="h-4 w-4" />
                  <span>Captured in: {filteredGallery[lightboxIndex].year}</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
