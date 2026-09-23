"use client";

import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import ImageExtension from "@tiptap/extension-image";
import LinkExtension from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import Underline from "@tiptap/extension-underline";
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Heading2,
  Heading3,
  List as ListIcon,
  ListOrdered as ListOrderedIcon,
  Quote as QuoteIcon,
  Code as CodeIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  htmlToMarkdown,
  looksLikeHtml,
  markdownToHtml,
} from "@/lib/markdown";

type EditorMode = "rich" | "markdown";

interface RichTextEditorProps {
  content: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

/**
 * CMS body editor — Rich text (HTML via TipTap) or Markdown.
 * Stored value is either HTML or Markdown; public pages accept both.
 */
export function RichTextEditor({ content, onChange, placeholder }: RichTextEditorProps) {
  const [mode, setMode] = useState<EditorMode>(() =>
    content.trim() && !looksLikeHtml(content) ? "markdown" : "rich",
  );
  const [markdown, setMarkdown] = useState(() =>
    content.trim() && !looksLikeHtml(content) ? content : "",
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      ImageExtension,
      LinkExtension.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: placeholder || "Start writing…" }),
      Underline,
    ],
    content: looksLikeHtml(content) || !content.trim() ? content : markdownToHtml(content),
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getHTML());
    },
    editorProps: {
      attributes: {
        class:
          "prose prose-base max-w-none focus:outline-none min-h-[200px] px-3 py-2",
      },
    },
  });

  // Keep TipTap in sync when parent loads async content (edit forms).
  useEffect(() => {
    if (!editor || mode !== "rich") return;
    const current = editor.getHTML();
    if (looksLikeHtml(content) && content !== current) {
      editor.commands.setContent(content || "", false);
    }
  }, [content, editor, mode]);

  const switchMode = (next: EditorMode) => {
    if (next === mode) return;
    if (next === "markdown") {
      const html = editor?.getHTML() ?? content;
      const md = looksLikeHtml(html) || html.includes("<") ? htmlToMarkdown(html) : html;
      setMarkdown(md);
      onChange(md);
      setMode("markdown");
      return;
    }
    // markdown → rich
    const html = markdownToHtml(markdown);
    editor?.commands.setContent(html || "<p></p>", false);
    onChange(html || "<p></p>");
    setMode("rich");
  };

  if (!editor) return null;

  const ToolbarButton = ({
    onClick,
    active,
    title,
    children,
  }: {
    onClick: () => void;
    active?: boolean;
    title: string;
    children: React.ReactNode;
  }) => (
    <Button
      type="button"
      variant={active ? "primary" : "ghost"}
      size="sm"
      onClick={onClick}
      title={title}
      aria-label={title}
      className={cn(
        "h-8 w-8 p-0",
        active
          ? "bg-ieee-blue text-white shadow-xs"
          : "text-slate-600 hover:bg-white hover:text-ieee-navy",
      )}
    >
      {children}
    </Button>
  );

  return (
    <div className="rounded-lg border border-[var(--dash-border,#d8dee6)] bg-white">
      <div className="flex flex-wrap items-center gap-2 border-b border-[var(--dash-border,#d8dee6)] bg-[var(--dash-muted,#eef2f6)] px-2 py-1.5">
        <div className="flex rounded-lg border border-[var(--dash-border,#d8dee6)] bg-white p-0.5">
          <button
            type="button"
            onClick={() => switchMode("rich")}
            className={cn(
              "cursor-pointer rounded-md px-2.5 py-1 text-sm font-semibold transition-colors",
              mode === "rich"
                ? "bg-ieee-blue text-white"
                : "text-slate-600 hover:bg-brand-50 hover:text-ieee-navy",
            )}
          >
            Rich text
          </button>
          <button
            type="button"
            onClick={() => switchMode("markdown")}
            className={cn(
              "cursor-pointer rounded-md px-2.5 py-1 text-sm font-semibold transition-colors",
              mode === "markdown"
                ? "bg-ieee-blue text-white"
                : "text-slate-600 hover:bg-brand-50 hover:text-ieee-navy",
            )}
          >
            Markdown
          </button>
        </div>

        {mode === "rich" ? (
          <div className="flex flex-wrap items-center gap-1">
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBold().run()}
              active={editor.isActive("bold")}
              title="Bold"
            >
              <BoldIcon className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleItalic().run()}
              active={editor.isActive("italic")}
              title="Italic"
            >
              <ItalicIcon className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              active={editor.isActive("underline")}
              title="Underline"
            >
              <UnderlineIcon className="h-4 w-4" />
            </ToolbarButton>
            <div className="mx-1 h-4 w-[1px] bg-slate-300" />
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              active={editor.isActive("heading", { level: 2 })}
              title="Heading 2"
            >
              <Heading2 className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
              active={editor.isActive("heading", { level: 3 })}
              title="Heading 3"
            >
              <Heading3 className="h-4 w-4" />
            </ToolbarButton>
            <div className="mx-1 h-4 w-[1px] bg-slate-300" />
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              active={editor.isActive("bulletList")}
              title="Bullet list"
            >
              <ListIcon className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              active={editor.isActive("orderedList")}
              title="Numbered list"
            >
              <ListOrderedIcon className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              active={editor.isActive("blockquote")}
              title="Blockquote"
            >
              <QuoteIcon className="h-4 w-4" />
            </ToolbarButton>
            <ToolbarButton
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              active={editor.isActive("codeBlock")}
              title="Code block"
            >
              <CodeIcon className="h-4 w-4" />
            </ToolbarButton>
          </div>
        ) : (
          <p className="text-sm text-slate-500">
            GFM Markdown — headings, lists, links, code fences
          </p>
        )}
      </div>

      {mode === "rich" ? (
        <EditorContent editor={editor} />
      ) : (
        <textarea
          value={markdown}
          onChange={(e) => {
            const next = e.target.value;
            setMarkdown(next);
            onChange(next);
          }}
          placeholder={placeholder || "Write Markdown…"}
          className="min-h-[240px] w-full resize-y bg-white px-3 py-2 font-mono text-sm leading-relaxed text-ieee-navy outline-none placeholder:text-slate-400 focus:ring-0"
          spellCheck
        />
      )}
    </div>
  );
}
