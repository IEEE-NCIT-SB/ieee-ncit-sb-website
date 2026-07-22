"use client";

import { useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import type { Event } from "@/lib/db/schema";

type GalleryEvent = Pick<Event, "id" | "title" | "slug" | "gallery">;

export function GalleryClient({ events }: { events: GalleryEvent[] }) {
  const [selectedEvent, setSelectedEvent] = useState<string | null>(null);
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  const filtered = selectedEvent
    ? events.filter((e) => e.slug === selectedEvent)
    : events;

  const allImages = filtered.flatMap((e) =>
    (e.gallery ?? []).map((img) => ({ img, eventTitle: e.title })),
  );

  const openLightbox = useCallback((index: number) => setLightboxIndex(index), []);
  const closeLightbox = useCallback(() => setLightboxIndex(null), []);
  const goNext = useCallback(
    () => setLightboxIndex((prev) => (prev !== null ? Math.min(prev + 1, allImages.length - 1) : null)),
    [allImages.length],
  );
  const goPrev = useCallback(
    () => setLightboxIndex((prev) => (prev !== null ? Math.max(prev - 1, 0) : null)),
    [],
  );

  return (
    <div className="mx-auto max-w-7xl px-6 py-16">
      <h1 className="mb-2 text-3xl font-bold text-gray-900">Gallery</h1>
      <p className="mb-8 text-gray-600">Photos from our events and activities.</p>

      <div className="mb-8 flex flex-wrap gap-2">
        <Button
          variant={selectedEvent === null ? "primary" : "outline"}
          size="sm"
          onClick={() => setSelectedEvent(null)}
        >
          All
        </Button>
        {events.map((e) => (
          <Button
            key={e.id}
            variant={selectedEvent === e.slug ? "primary" : "outline"}
            size="sm"
            onClick={() => setSelectedEvent(e.slug)}
          >
            {e.title}
          </Button>
        ))}
      </div>

      {allImages.length === 0 ? (
        <p className="py-12 text-center text-gray-500">No gallery images available.</p>
      ) : (
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {allImages.map((item, i) => (
            <button
              key={i}
              onClick={() => openLightbox(i)}
              className="group relative mb-4 block w-full overflow-hidden rounded-lg"
            >
              <img
                src={item.img}
                alt={`${item.eventTitle} photo ${i + 1}`}
                className="w-full transform transition duration-300 group-hover:scale-105"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-black/50 to-transparent p-3 opacity-0 transition-opacity group-hover:opacity-100">
                <span className="text-sm text-white">{item.eventTitle}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      {lightboxIndex !== null && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4"
          onClick={closeLightbox}
        >
          <button
            onClick={(e) => { e.stopPropagation(); closeLightbox(); }}
            className="absolute right-6 top-6 text-3xl text-white hover:text-gray-300"
          >
            &times;
          </button>

          {lightboxIndex > 0 && (
            <button
              onClick={(e) => { e.stopPropagation(); goPrev(); }}
              className="absolute left-6 text-4xl text-white hover:text-gray-300"
            >
              &#8249;
            </button>
          )}

          {lightboxIndex < allImages.length - 1 && (
            <button
              onClick={(e) => { e.stopPropagation(); goNext(); }}
              className="absolute right-6 text-4xl text-white hover:text-gray-300"
            >
              &#8250;
            </button>
          )}

          <img
            src={allImages[lightboxIndex].img}
            alt={`Photo ${lightboxIndex + 1}`}
            className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
