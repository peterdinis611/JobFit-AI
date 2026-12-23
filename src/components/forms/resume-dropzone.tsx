"use client";

import { useId, useRef, useState } from "react";
import { useDrop } from "react-dnd";
import { NativeTypes } from "react-dnd-html5-backend";
import { FileText, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";

const ACCEPT = ".pdf,application/pdf";
const MAX_BYTES = 4 * 1024 * 1024;
const ALLOWED_EXT = new Set(["pdf"]);
const FORMATS = ["PDF"] as const;

type NativeFileDrop = {
  files: File[];
};

function extension(name: string) {
  const index = name.lastIndexOf(".");
  return index >= 0 ? name.slice(index + 1).toLowerCase() : "";
}

function formatBytes(size: number) {
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${Math.round(size / 1024)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function validateFile(file: File) {
  if (!ALLOWED_EXT.has(extension(file.name))) {
    return "Upload a PDF resume.";
  }
  if (file.size === 0) return "That file is empty.";
  if (file.size > MAX_BYTES) return "Resume files can be at most 4 MB.";
  return null;
}

export function ResumeDropzone({
  name = "resume",
  currentFilename,
  onFileChange,
}: {
  name?: string;
  currentFilename?: string;
  onFileChange?: (file: File | null) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);

  function assign(next: File | null) {
    const input = inputRef.current;
    if (!input) return;
    if (!next) {
      input.value = "";
      setFile(null);
      setError(null);
      onFileChange?.(null);
      return;
    }
    const problem = validateFile(next);
    if (problem) {
      input.value = "";
      setFile(null);
      setError(problem);
      onFileChange?.(null);
      return;
    }
    const transfer = new DataTransfer();
    transfer.items.add(next);
    input.files = transfer.files;
    setFile(next);
    setError(null);
    onFileChange?.(next);
  }

  const [{ isOver, canDrop }, drop] = useDrop(
    () => ({
      accept: NativeTypes.FILE,
      drop: (item: NativeFileDrop) => {
        const next = item.files[0];
        if (next) assign(next);
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        canDrop: monitor.canDrop(),
      }),
    }),
    [],
  );

  const dragging = isOver && canDrop;

  return (
    <div className="grid gap-2">
      <label
        ref={(node) => {
          drop(node);
        }}
        htmlFor={inputId}
        className={`resume-dropzone ${dragging ? "is-dragging" : ""} ${file ? "has-file" : ""}`}
      >
        <input
          ref={inputRef}
          id={inputId}
          name={name}
          type="file"
          accept={ACCEPT}
          className="sr-only"
          onChange={(event) => assign(event.target.files?.[0] ?? null)}
        />
        <span className="resume-dropzone-rail" aria-hidden="true" />
        {file ? (
          <span className="resume-dropzone-file">
            <span className="resume-dropzone-icon">
              <FileText aria-hidden="true" />
            </span>
            <span>
              <strong>{file.name}</strong>
              <small>
                {formatBytes(file.size)} · {extension(file.name).toUpperCase()} · ready to save
              </small>
            </span>
          </span>
        ) : (
          <span className="resume-dropzone-empty">
            <span className="resume-dropzone-icon">
              <Upload aria-hidden="true" />
            </span>
            <strong>{dragging ? "Drop the PDF to attach it" : "Drop a PDF resume here, or browse"}</strong>
            <small>
              One PDF, up to 4 MB.
              {currentFilename ? ` Current file: ${currentFilename}.` : ""}
            </small>
            <span className="resume-dropzone-formats">
              {FORMATS.map((format) => (
                <span key={format}>{format}</span>
              ))}
            </span>
          </span>
        )}
      </label>
      {file ? (
        <div className="flex justify-end">
          <Button
            type="button"
            variant="ghost"
            className="h-9"
            onClick={() => assign(null)}
          >
            <X />
            Remove file
          </Button>
        </div>
      ) : null}
      {error ? (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
