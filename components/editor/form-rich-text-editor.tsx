"use client";

import { useState } from "react";
import { RichTextEditor } from "@/components/editor/rich-text-editor";

/** Hidden-input wrapper for server-action forms (pages). Supports HTML or Markdown. */
export function FormRichTextEditor({
  name,
  defaultValue = "",
  placeholder,
}: {
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const [value, setValue] = useState(defaultValue);

  return (
    <>
      <input type="hidden" name={name} value={value} />
      <RichTextEditor content={value} onChange={setValue} placeholder={placeholder} />
    </>
  );
}
