"use client";

import { useEffect, useRef } from "react";

type RichTextEditorProps = {
  value: string;
  onChange: (value: string) => void;
  minHeight?: number;
};

function runCommand(command: string, value?: string) {
  document.execCommand(command, false, value);
}

export function RichTextEditor({ value, onChange, minHeight = 180 }: RichTextEditorProps) {
  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!editorRef.current) return;
    if (editorRef.current.innerHTML !== value) {
      editorRef.current.innerHTML = value;
    }
  }, [value]);

  return (
    <div className="admin-soft-card overflow-hidden rounded-[1.35rem]">
      <div className="flex flex-wrap gap-1.5 border-b border-[var(--border)] bg-[color-mix(in_srgb,var(--surface-strong)_78%,transparent)] p-2.5">
        <ToolbarButton label="B" onClick={() => runCommand("bold")} />
        <ToolbarButton label="I" onClick={() => runCommand("italic")} />
        <ToolbarButton label="U" onClick={() => runCommand("underline")} />
        <ToolbarButton label="• Liste" onClick={() => runCommand("insertUnorderedList")} />
        <ToolbarButton label="1. Liste" onClick={() => runCommand("insertOrderedList")} />
        <ToolbarButton
          label="Link"
          onClick={() => {
            const url = window.prompt("Bağlantı URL");
            if (url) runCommand("createLink", url);
          }}
        />
      </div>
      <div
        ref={editorRef}
        className="prose max-w-none bg-[color-mix(in_srgb,var(--background)_90%,transparent)] px-4 py-3.5 outline-none"
        style={{ minHeight }}
        contentEditable
        suppressContentEditableWarning
        onInput={(event) => onChange((event.target as HTMLDivElement).innerHTML)}
      />
    </div>
  );
}

function ToolbarButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="inline-flex min-h-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--background)]/84 px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] transition hover:-translate-y-0.5 hover:border-[var(--border-strong)] hover:bg-[var(--surface-soft)]"
    >
      {label}
    </button>
  );
}
