"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { ui } from "@/lib/design";

type SectionContent = Record<string, unknown>;
type Metric = { label: string; value: string };
type Announcement = {
  kind: "notice" | "banner";
  title: string;
  text: string;
  link: string;
  linkLabel: string;
  enabled: boolean;
  schedule: "always" | "once" | "yearly";
  startDate: string;
  endDate: string;
};

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {};
}

function asText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readMetrics(value: unknown): Metric[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const metric = asRecord(item);
    return { label: asText(metric.label), value: asText(metric.value) };
  });
}

function readAnnouncements(value: unknown): Announcement[] {
  if (!Array.isArray(value)) return [];
  return value.map((item) => {
    const notice = asRecord(item);
    return {
      kind: notice.kind === "banner" ? "banner" : "notice",
      title: asText(notice.title),
      text: asText(notice.text) || asText(notice.message),
      link: asText(notice.link),
      linkLabel: asText(notice.linkLabel),
      enabled: notice.enabled !== false,
      schedule: notice.schedule === "yearly" || notice.repeatAnnually === true
        ? "yearly"
        : notice.schedule === "once" || notice.startDate || notice.endDate
          ? "once"
          : "always",
      startDate: asText(notice.startDate),
      endDate: asText(notice.endDate),
    };
  });
}

function TextField({
  label,
  value,
  onChange,
  type = "text",
  placeholder,
  hint,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: "text" | "url" | "date";
  placeholder?: string;
  hint?: string;
}) {
  return (
    <label className="block min-w-0">
      <span className={ui.fieldLabel}>{label}</span>
      <input
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={ui.fieldControl}
      />
      {hint ? <span className={ui.fieldHint}>{hint}</span> : null}
    </label>
  );
}

function CheckField({
  checked,
  onChange,
  children,
}: {
  checked: boolean;
  onChange: (checked: boolean) => void;
  children: string;
}) {
  return (
    <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ieee-navy">
      <input
        type="checkbox"
        checked={checked}
        onChange={(event) => onChange(event.target.checked)}
        className="h-5 w-5 cursor-pointer rounded border-[var(--dash-border)] text-ieee-blue focus:ring-ieee-cyan"
      />
      {children}
    </label>
  );
}

export function HomepageSectionFields({
  sectionType,
  initialContent,
}: {
  sectionType: string;
  initialContent: SectionContent;
}) {
  const [content, setContent] = useState<SectionContent>(initialContent);

  function setField(field: string, value: unknown) {
    setContent((current) => ({ ...current, [field]: value }));
  }

  function setCtaField(field: "primaryCta" | "secondaryCta" | "cta", key: string, value: string) {
    setContent((current) => ({
      ...current,
      [field]: { ...asRecord(current[field]), [key]: value },
    }));
  }

  function updateMetric(index: number, values: Partial<Metric>) {
    setContent((current) => ({
      ...current,
      items: readMetrics(current.items).map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...values } : item,
      ),
    }));
  }

  function updateAnnouncement(index: number, values: Partial<Announcement>) {
    setContent((current) => ({
      ...current,
      items: readAnnouncements(current.items).map((item, itemIndex) =>
        itemIndex === index ? { ...item, ...values } : item,
      ),
    }));
  }

  const heroPrimary = asRecord(content.primaryCta);
  const heroSecondary = asRecord(content.secondaryCta);
  const cta = asRecord(content.cta);
  const metrics = readMetrics(content.items);
  const announcements = readAnnouncements(content.items);

  return (
    <>
      <input type="hidden" name="content" value={JSON.stringify(content)} />

      {sectionType === "hero" ? (
        <div className="space-y-5">
          <div className="grid gap-4 md:grid-cols-2">
            <Textarea
              label="Main headline"
              rows={2}
              value={asText(content.headline)}
              onChange={(event) => setField("headline", event.target.value)}
            />
            <Textarea
              label="Supporting text"
              rows={3}
              value={asText(content.subheadline)}
              onChange={(event) => setField("subheadline", event.target.value)}
            />
          </div>
          <div className="space-y-3">
            <h3 className={ui.sectionTitle}>Main button</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Button label"
                value={asText(heroPrimary.label)}
                onChange={(value) => setCtaField("primaryCta", "label", value)}
              />
              <TextField
                label="Button destination"
                value={asText(heroPrimary.href)}
                onChange={(value) => setCtaField("primaryCta", "href", value)}
                placeholder="/membership"
              />
            </div>
          </div>
          <div className="space-y-3">
            <h3 className={ui.sectionTitle}>Secondary button</h3>
            <div className="grid gap-4 md:grid-cols-2">
              <TextField
                label="Button label"
                value={asText(heroSecondary.label)}
                onChange={(value) => setCtaField("secondaryCta", "label", value)}
              />
              <TextField
                label="Button destination"
                value={asText(heroSecondary.href)}
                onChange={(value) => setCtaField("secondaryCta", "href", value)}
                placeholder="/events"
              />
            </div>
          </div>
        </div>
      ) : null}

      {sectionType === "stats" ? (
        <div className="space-y-4">
          <p className="text-sm text-slate-600">These short figures appear in the proof strip near the bottom of the homepage.</p>
          {metrics.map((metric, index) => (
            <div key={`metric-${index}`} className="grid items-end gap-3 border-t border-[var(--dash-border)] pt-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto]">
              <TextField
                label={`Figure ${index + 1} label`}
                value={metric.label}
                onChange={(value) => updateMetric(index, { label: value })}
                placeholder="Active members"
              />
              <TextField
                label="Value"
                value={metric.value}
                onChange={(value) => updateMetric(index, { value })}
                placeholder="120+"
              />
              <Button
                type="button"
                variant="danger"
                size="sm"
                aria-label={`Remove figure ${index + 1}`}
                onClick={() => setField("items", metrics.filter((_, itemIndex) => itemIndex !== index))}
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                Remove
              </Button>
            </div>
          ))}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setField("items", [...metrics, { label: "", value: "" }])}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add figure
          </Button>
        </div>
      ) : null}

      {sectionType === "announcements" ? (
        <div className="space-y-5">
          <div className="rounded-lg border border-brand-100 bg-brand-50/50 p-4">
            <h3 className="font-semibold text-ieee-navy">Notices and occasion banners</h3>
            <p className="mt-1 text-sm text-slate-600">
              Add a short notice strip or a larger campaign banner. Set dates for a one-time event, or repeat the same date window every year.
            </p>
          </div>
          {announcements.map((notice, index) => {
            const schedule = notice.schedule;

            return (
              <fieldset key={`notice-${index}`} className="min-w-0 space-y-4 border-t border-[var(--dash-border)] pt-5">
                <legend className="sr-only">Homepage notice {index + 1}</legend>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h4 className="font-semibold text-ieee-navy">Notice {index + 1}</h4>
                  <div className="flex flex-wrap items-center gap-4">
                    <CheckField
                      checked={notice.enabled}
                      onChange={(enabled) => updateAnnouncement(index, { enabled })}
                    >
                      Show this notice
                    </CheckField>
                    <Button
                      type="button"
                      variant="danger"
                      size="sm"
                      onClick={() => setField("items", announcements.filter((_, itemIndex) => itemIndex !== index))}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                      Remove
                    </Button>
                  </div>
                </div>

                <label className="block max-w-sm">
                  <span className={ui.fieldLabel}>Display style</span>
                  <select
                    value={notice.kind}
                    onChange={(event) => updateAnnouncement(index, { kind: event.target.value as Announcement["kind"] })}
                    className={ui.selectControl}
                  >
                    <option value="notice">Notice strip</option>
                    <option value="banner">Campaign banner</option>
                  </select>
                </label>

                {notice.kind === "banner" ? (
                  <div className="grid gap-4 md:grid-cols-2">
                    <TextField
                      label="Banner heading"
                      value={notice.title}
                      onChange={(title) => updateAnnouncement(index, { title })}
                      placeholder="IEEE Day celebration"
                    />
                    <TextField
                      label="Button label"
                      value={notice.linkLabel}
                      onChange={(linkLabel) => updateAnnouncement(index, { linkLabel })}
                      placeholder="See the celebration"
                    />
                  </div>
                ) : null}

                <Textarea
                  label={notice.kind === "banner" ? "Banner message" : "Notice text"}
                  rows={2}
                  value={notice.text}
                  onChange={(event) => updateAnnouncement(index, { text: event.target.value })}
                  placeholder="Write the message visitors should see"
                />
                <TextField
                  label={notice.kind === "banner" ? "Button destination" : "Optional link destination"}
                  value={notice.link}
                  onChange={(link) => updateAnnouncement(index, { link })}
                  placeholder="/events or https://example.org"
                />

                <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.3fr)] md:items-start">
                  <label className="block">
                    <span className={ui.fieldLabel}>Schedule</span>
                    <select
                      value={schedule}
                      onChange={(event) => {
                        const mode = event.target.value;
                        updateAnnouncement(index, {
                          schedule: mode as Announcement["schedule"],
                          startDate: mode === "always" ? "" : notice.startDate,
                          endDate: mode === "always" ? "" : notice.endDate,
                        });
                      }}
                      className={ui.selectControl}
                    >
                      <option value="always">Always show</option>
                      <option value="once">Show during a date range</option>
                      <option value="yearly">Repeat every year</option>
                    </select>
                  </label>
                  {schedule !== "always" ? (
                    <>
                      <TextField
                        type="date"
                        label="Starts on"
                        value={notice.startDate}
                        onChange={(startDate) => updateAnnouncement(index, { startDate })}
                        hint={schedule === "yearly" ? "The year is ignored; this month and day repeat." : undefined}
                      />
                      <TextField
                        type="date"
                        label="Ends on"
                        value={notice.endDate}
                        onChange={(endDate) => updateAnnouncement(index, { endDate })}
                        hint={schedule === "yearly" ? "The year is ignored; this month and day repeat." : undefined}
                      />
                    </>
                  ) : null}
                </div>
              </fieldset>
            );
          })}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setField("items", [
              ...announcements,
              {
                kind: "notice",
                title: "",
                text: "",
                link: "",
                linkLabel: "",
                enabled: true,
                schedule: "always",
                startDate: "",
                endDate: "",
              },
            ])}
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add notice or banner
          </Button>
        </div>
      ) : null}

      {sectionType === "cta" ? (
        <div className="space-y-4">
          <Textarea
            label="Invitation heading"
            rows={2}
            value={asText(content.headline)}
            onChange={(event) => setField("headline", event.target.value)}
          />
          <Textarea
            label="Supporting message"
            rows={3}
            value={asText(content.body)}
            onChange={(event) => setField("body", event.target.value)}
          />
          <div className="grid gap-4 md:grid-cols-2">
            <TextField
              label="Button label"
              value={asText(cta.label)}
              onChange={(value) => setCtaField("cta", "label", value)}
            />
            <TextField
              label="Button destination"
              value={asText(cta.href)}
              onChange={(value) => setCtaField("cta", "href", value)}
              placeholder="/membership"
            />
          </div>
        </div>
      ) : null}

      {sectionType === "events_preview" ? (
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            This area automatically lists upcoming published events. Manage the event details and publishing status in Events.
          </p>
          <Button href="/dashboard/events" variant="outline" size="sm">Manage events</Button>
        </div>
      ) : null}

      {sectionType === "posts_preview" ? (
        <div className="space-y-3">
          <p className="text-sm text-slate-600">
            This area automatically lists the latest published posts. Manage articles and publishing status in Blog posts.
          </p>
          <Button href="/dashboard/posts" variant="outline" size="sm">Manage posts</Button>
        </div>
      ) : null}
    </>
  );
}
