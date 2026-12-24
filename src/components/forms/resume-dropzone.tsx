"use client";

import { useEffect, useId, useRef, useState } from "react";
import { useDrop } from "react-dnd";
import { NativeTypes } from "react-dnd-html5-backend";
import { FileText, Upload, X } from "lucide-react";
import { usePdfDropRegistration } from "@/components/forms/pdf-drop-scope";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  PDF_ACCEPT,
  PDF_MAX_BYTES,
  firstNativeFile,
  formatBytes,
  inspectNativePdfDrop,
  pdfExtension,
  validatePdfFile,
  type NativePdfDropItem,
} from "@/lib/resume/pdf-file";

export function ResumeDropzone({
  name = "resume",
  currentFilename,
  dropLabel = "Drop a PDF resume anywhere on this page",
  onFileChange,
}: {
  name?: string;
  currentFilename?: string;
  dropLabel?: string;
  onFileChange?: (file: File | null) => void;
}) {
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const previewRef = useRef<string | null>(null);
  const onFileChangeRef = useRef(onFileChange);

  useEffect(() => {
    onFileChangeRef.current = onFileChange;
  }, [onFileChange]);

  useEffect(() => {
    return () => {
      if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    };
  }, []);

  function replacePreview(next: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next ? URL.createObjectURL(next) : null;
    setPreviewUrl(previewRef.current);
  }

  async function assign(next: File | null) {
    const seq = ++seqRef.current;
    const input = inputRef.current;
    if (!next) {
      if (input) input.value = "";
      replacePreview(null);
      setFile(null);
      setError(null);
      onFileChangeRef.current?.(null);
      return;
    }

    const problem = await validatePdfFile(next);
    if (seq !== seqRef.current) return;

    if (problem) {
      if (input) input.value = "";
      replacePreview(null);
      setFile(null);
      setError(problem);
      onFileChangeRef.current?.(null);
      return;
    }

    if (input) {
      const transfer = new DataTransfer();
      transfer.items.add(next);
      input.files = transfer.files;
    }
    replacePreview(next);
    setFile(next);
    setError(null);
    onFileChangeRef.current?.(next);
  }

  const assignRef = useRef(assign);

  useEffect(() => {
    assignRef.current = assign;
  });

  const { activate } = usePdfDropRegistration((next) => {
    void assignRef.current(next);
  }, dropLabel);

  const [{ isOver, item }, drop] = useDrop(
    () => ({
      accept: NativeTypes.FILE,
      canDrop: () => true,
      drop: (dragItem: NativePdfDropItem) => {
        const files = dragItem.files ?? [];
        if (files.length !== 1) {
          setError(files.length > 1 ? "Drop one PDF at a time." : "Upload a PDF resume.");
          return;
        }
        const next = firstNativeFile(dragItem);
        if (next) void assignRef.current(next);
      },
      collect: (monitor) => ({
        isOver: monitor.isOver(),
        item: monitor.getItem() as NativePdfDropItem | null,
      }),
    }),
    [],
  );

  const hover = item ? inspectNativePdfDrop(item) : null;
  const dragging = isOver && hover?.ok !== false;
  const blocked = isOver && hover?.ok === false;
  const used = file ? Math.min(100, Math.round((file.size / PDF_MAX_BYTES) * 100)) : 0;

  return (
    <div
      ref={(node) => {
        drop(node);
      }}
      className="grid gap-3"
      onPointerDown={activate}
      onFocusCapture={activate}
    >
      {file ? (
        <div
          className={`resume-dropzone has-file is-preview ${dragging ? "is-dragging" : ""} ${blocked ? "is-blocked" : ""}`}
        >
          <span className="pdf-drop-crop pdf-drop-crop-tl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-tr" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-bl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-br" aria-hidden="true" />
          <div className="resume-dropzone-preview">
            {previewUrl ? (
              <iframe src={previewUrl} title={`Preview of ${file.name}`} />
            ) : (
              <p>Opening preview…</p>
            )}
            {dragging || blocked ? <span className="resume-dropzone-shield" /> : null}
          </div>
          <div className="resume-dropzone-meta">
            <span className="resume-dropzone-icon">
              <FileText aria-hidden="true" />
            </span>
            <div>
              <strong>{file.name}</strong>
              <small>
                {formatBytes(file.size)} · {(pdfExtension(file.name) || "pdf").toUpperCase()} · ready to save
              </small>
            </div>
            <Badge variant="secondary">{used}% of 4 MB</Badge>
          </div>
          <Progress value={used} aria-label={`${file.name} uses ${used} percent of the 4 MB limit`} />
          <div className="flex flex-wrap justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              className="h-9"
              onClick={() => inputRef.current?.click()}
            >
              Replace file
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="h-9"
              onClick={() => void assign(null)}
            >
              <X />
              Remove file
            </Button>
          </div>
          <input
            ref={inputRef}
            id={inputId}
            name={name}
            type="file"
            accept={PDF_ACCEPT}
            className="sr-only"
            onChange={(event) => void assign(event.target.files?.[0] ?? null)}
          />
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`resume-dropzone ${dragging ? "is-dragging" : ""} ${blocked ? "is-blocked" : ""}`}
        >
          <span className="pdf-drop-crop pdf-drop-crop-tl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-tr" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-bl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-br" aria-hidden="true" />
          <span className="resume-dropzone-rail" aria-hidden="true" />
          <input
            ref={inputRef}
            id={inputId}
            name={name}
            type="file"
            accept={PDF_ACCEPT}
            className="sr-only"
            onChange={(event) => void assign(event.target.files?.[0] ?? null)}
          />
          <span className="resume-dropzone-empty">
            <span className="resume-dropzone-icon">
              <Upload aria-hidden="true" />
            </span>
            <strong>
              {blocked
                ? (hover && !hover.ok ? hover.reason : "Upload a PDF resume.")
                : dragging
                  ? "Drop the PDF to attach it"
                  : "Drop a PDF resume here, or browse"}
            </strong>
            <small>
              One PDF, up to 4 MB. You can also drop it anywhere on the page.
              {currentFilename ? ` Current file: ${currentFilename}.` : ""}
            </small>
            <span className="resume-dropzone-formats">
              <Badge variant="outline">PDF</Badge>
              <Badge variant="outline">4 MB max</Badge>
            </span>
          </span>
        </label>
      )}
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>Could not use that file</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
