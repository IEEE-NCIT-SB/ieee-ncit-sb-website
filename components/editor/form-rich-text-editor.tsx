"use client";

import { useState } from "react";
import { RichTextEditor } from "@/components/editor/rich-text-editor";

export function FormRichTextEditor({
  name,
  defaultValue = "",
  placeholder,
}: {
  name: string;
  defaultValue?: string;
  placeholder?: string;
}) {
  const [html, setHtml] = useState(defaultValue);

  return (
    <>
      <input type="hidden" name={name} value={html} />
      <RichTextEditor content={html} onChange={setHtml} placeholder={placeholder} />
    </>
  );
}
