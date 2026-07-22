"use client";

import React, { useState, useEffect } from "react";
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

  // Flatten all gallery images from events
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

  // Extract unique years
  const years = ["All", ...Array.from(new Set(allImages.map((img) => img.year)))].sort(
    (a, b) => b.localeCompare(a)
  );

  // Extract unique event names
  const eventNames = ["All", ...Array.from(new Set(allImages.map((img) => img.eventName)))];

  // Filter images
  const filteredGallery = allImages.filter((img) => {
    if (selectedYear !== "All" && img.year !== selectedYear) return false;
    if (selectedEventName !== "All" && img.eventName !== selectedEventName) return false;
    return true;
  });

  const handlePrev = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex(lightboxIndex === 0 ? filteredGallery.length - 1 : lightboxIndex - 1);
  };

  const handleNext = () => {
    if (lightboxIndex === null) return;
    setLightboxIndex(lightboxIndex === filteredGallery.length - 1 ? 0 : lightboxIndex + 1);
  };

  // Keyboard navigation inside lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (lightboxIndex === null) return;
      if (e.key === "ArrowLeft") handlePrev();
      if (e.key === "ArrowRight") handleNext();
      if (e.key === "Escape") setLightboxIndex(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [lightboxIndex, filteredGallery]);

  return (
    <div className="w-full bg-white pt-24 min-h-screen">
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          
          {/* Header Block */}
          <div className="text-center max-w-3xl mx-auto mb-12">
            <h1 className="font-display font-bold text-4xl text-ieee-navy">
              Photo Gallery
            </h1>
            <div className="w-16 h-1 bg-ieee-blue mx-auto my-4 rounded"></div>
            <p className="text-slate-500 text-sm">
              Snapshots of our dynamic NCIT campus workshops, code hacking marathons, and collaborative projects.
            </p>
          </div>

          {/* Filters Toolbar */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-5 shadow-sm mb-10 flex flex-col sm:flex-row gap-4 justify-between items-center">
            <div className="flex items-center space-x-2 text-xs font-semibold text-slate-500 uppercase tracking-wider font-mono">
              <ImageIcon className="h-4 w-4 text-slate-400" />
              <span>Captured Snaps ({filteredGallery.length})</span>
            </div>

            <div className="flex flex-wrap gap-3 items-center justify-end w-full sm:w-auto">
              {/* Year Selector */}
              <div className="relative select-none">
                <select
                  value={selectedYear}
                  onChange={(e) => {
                    setSelectedYear(e.target.value);
                    setSelectedEventName("All"); // Reset event name filter on year change
                  }}
                  className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 pl-3.5 pr-8 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-ieee-blue cursor-pointer appearance-none"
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
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                  <Filter className="h-3 w-3" />
                </div>
              </div>

              {/* Event Name Selector */}
              <div className="relative select-none">
                <select
                  value={selectedEventName}
                  onChange={(e) => setSelectedEventName(e.target.value)}
                  className="text-xs font-semibold text-slate-700 bg-white border border-slate-200 pl-3.5 pr-8 py-2 rounded-xl focus:outline-none focus:ring-1 focus:ring-ieee-blue cursor-pointer appearance-none max-w-xs"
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
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                  <Filter className="h-3 w-3" />
                </div>
              </div>
            </div>
          </div>

          {/* Thumbnail Grid Layout */}
          {filteredGallery.length === 0 ? (
            <div className="text-center py-12 text-slate-400 bg-slate-50 border border-slate-100 rounded-2xl p-6 max-w-md mx-auto shadow-sm">
              <ImageIcon className="h-8 w-8 mx-auto text-slate-300 mb-2 animate-pulse" />
              <p className="text-xs">No media resources logged matching this filter.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {filteredGallery.map((img, idx) => (
                <div
                  key={idx}
                  onClick={() => setLightboxIndex(idx)}
                  className="group relative h-64 bg-slate-100 rounded-2xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md hover:scale-[1.01] transition-all duration-300 cursor-pointer"
                >
                  <img
                    src={img.imageUrl}
                    alt={img.eventName}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />

                  {/* Caption Overlay on Hover */}
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-900/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-5 text-white">
                    <span className="bg-ieee-blue text-[8px] font-bold px-2 py-0.5 rounded uppercase self-start mb-2 tracking-wider">
                      {img.eventName}
                    </span>
                    <p className="text-sm font-semibold line-clamp-2">
                      IEEE Event Capture
                    </p>
                    <p className="text-[10px] text-slate-300 font-mono mt-1">
                      Academic Year: {img.year}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* LIGHTBOX POPUP VIEW */}
          {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
            <div className="fixed inset-0 z-50 bg-slate-955/95 flex flex-col justify-between p-4 sm:p-6 animate-fadeIn bg-black/90">
              
              {/* Top Bar controls */}
              <div className="flex justify-between items-center text-white pb-3 border-b border-slate-800/60 z-10">
                <div>
                  <span className="text-xs font-mono font-bold bg-slate-850 px-2.5 py-1 rounded border border-slate-800">
                    IMAGE {lightboxIndex + 1} OF {filteredGallery.length}
                  </span>
                </div>
                <button
                  onClick={() => setLightboxIndex(null)}
                  className="bg-slate-800 hover:bg-slate-700 text-white p-2 rounded-full transition-colors cursor-pointer"
                  title="Close Lightbox"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Middle Main Content */}
              <div className="flex-grow flex items-center justify-between relative max-h-[75vh] my-auto">
                {/* Prev Arrow */}
                <button
                  onClick={(e) => { e.stopPropagation(); handlePrev(); }}
                  className="absolute left-2 sm:left-4 bg-slate-800/80 hover:bg-slate-750 text-white p-3 rounded-full transition-colors z-20 cursor-pointer shadow-lg border border-slate-700"
                >
                  <ChevronLeft className="h-6 w-6" />
                </button>

                {/* Main Image */}
                <div className="w-full h-full flex items-center justify-center p-2">
                  <img
                    src={filteredGallery[lightboxIndex].imageUrl}
                    alt={filteredGallery[lightboxIndex].eventName}
                    className="max-h-[70vh] max-w-full object-contain rounded-lg shadow-2xl border border-slate-800"
                  />
                </div>

                {/* Next Arrow */}
                <button
                  onClick={(e) => { e.stopPropagation(); handleNext(); }}
                  className="absolute right-2 sm:right-4 bg-slate-800/80 hover:bg-slate-750 text-white p-3 rounded-full transition-colors z-20 cursor-pointer shadow-lg border border-slate-700"
                >
                  <ChevronRight className="h-6 w-6" />
                </button>
              </div>

              {/* Bottom Caption Block */}
              <div className="bg-slate-900 border border-slate-800 p-5 rounded-xl max-w-2xl mx-auto w-full text-center text-white space-y-2 z-10">
                <span className="bg-ieee-blue text-[9px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider">
                  {filteredGallery[lightboxIndex].eventName}
                </span>
                <p className="text-sm font-medium">
                  Event Photo Documentation
                </p>
                <div className="flex items-center justify-center space-x-1.5 text-[10px] text-slate-400 font-mono">
                  <Calendar className="h-3.5 w-3.5" />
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
