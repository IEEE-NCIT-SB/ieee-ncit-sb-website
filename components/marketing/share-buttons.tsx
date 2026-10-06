"use client";

import { useState } from "react";
import { Share2, Check, Copy, Linkedin, Twitter } from "lucide-react";

interface ShareButtonsProps {
  title: string;
  url?: string;
  className?: string;
}

export function ShareButtons({ title, url, className = "" }: ShareButtonsProps) {
  const [copied, setCopied] = useState(false);

  const getShareUrl = () => {
    if (url) return url;
    if (typeof window !== "undefined") return window.location.href;
    return "";
  };

  const handleCopy = async () => {
    const shareUrl = getShareUrl();
    if (!shareUrl) return;

    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Fallback if clipboard API fails
      const textarea = document.createElement("textarea");
      textarea.value = shareUrl;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareUrl = typeof window !== "undefined" ? getShareUrl() : "";
  const encodedUrl = encodeURIComponent(shareUrl);
  const encodedTitle = encodeURIComponent(title);

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-site-muted">
        <Share2 className="h-3.5 w-3.5 text-ieee-blue" />
        <span>Share with Peers</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex cursor-pointer items-center space-x-1.5 rounded-lg border border-site-line bg-white px-3 py-1.5 text-xs font-semibold text-ieee-navy shadow-sm transition-colors hover:border-ieee-blue hover:bg-brand-50/50 hover:text-ieee-blue focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
          title="Copy link to clipboard"
          aria-label="Copy link to clipboard"
        >
          {copied ? (
            <>
              <Check className="h-3.5 w-3.5 text-status-success" />
              <span className="text-status-success-strong font-bold">Copied!</span>
            </>
          ) : (
            <>
              <Copy className="h-3.5 w-3.5 text-site-muted" />
              <span>Copy Link</span>
            </>
          )}
        </button>

        <a
          href={`https://www.linkedin.com/sharing/share-offsite/?url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex cursor-pointer items-center space-x-1.5 rounded-lg border border-site-line bg-white px-3 py-1.5 text-xs font-semibold text-ieee-navy shadow-sm transition-colors hover:border-brand-700 hover:bg-brand-50 hover:text-brand-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
          title="Share on LinkedIn"
          aria-label="Share on LinkedIn"
        >
          <Linkedin className="h-3.5 w-3.5 text-brand-700" />
          <span>LinkedIn</span>
        </a>

        <a
          href={`https://twitter.com/intent/tweet?text=${encodedTitle}&url=${encodedUrl}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex cursor-pointer items-center space-x-1.5 rounded-lg border border-site-line bg-white px-3 py-1.5 text-xs font-semibold text-ieee-navy shadow-sm transition-colors hover:border-site-ink hover:bg-site-tint hover:text-site-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ieee-cyan"
          title="Share on X"
          aria-label="Share on X"
        >
          <Twitter className="h-3.5 w-3.5 text-site-ink" />
          <span>X / Twitter</span>
        </a>
      </div>
    </div>
  );
}
