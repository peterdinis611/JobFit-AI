"use client";

import { useEffect, useId, useRef, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { useDrop } from "react-dnd";
import { NativeTypes } from "react-dnd-html5-backend";
import { Check, FileText, Upload, X } from "@/components/icons";
import { usePdfDropRegistration } from "@/components/forms/pdf-drop-scope";
import { EmbeddedPdf } from "@/components/pdf/embedded-pdf";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Spinner } from "@/components/ui/spinner";
import { fill } from "@/lib/i18n/config";
import { localizeMessage } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/provider";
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

const styles = stylex.create({
  root: {
    display: "grid",
    gap: "0.75rem",
  },
  actions: {
    display: "flex",
    flexWrap: "wrap",
    justifyContent: "flex-end",
    gap: "0.5rem",
  },
  action: {
    height: "2.25rem",
  },
});

function attachFile(input: HTMLInputElement | null, next: File | null) {
  if (!input) return;
  if (!next) {
    input.value = "";
    return;
  }
  if (input.files?.[0] === next) return;
  const transfer = new DataTransfer();
  transfer.items.add(next);
  input.files = transfer.files;
}

export function ResumeDropzone({
  name = "resume",
  currentFilename,
  dropLabel,
  onFileChange,
}: {
  name?: string;
  currentFilename?: string;
  dropLabel?: string;
  onFileChange?: (file: File | null) => void;
}) {
  const { dict } = useI18n();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);
  const fileRef = useRef<File | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [checking, setChecking] = useState(false);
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

  useEffect(() => {
    attachFile(inputRef.current, fileRef.current);
  }, [file, checking]);

  function replacePreview(next: File | null) {
    if (previewRef.current) URL.revokeObjectURL(previewRef.current);
    previewRef.current = next ? URL.createObjectURL(next) : null;
    setPreviewUrl(previewRef.current);
  }

  async function assign(next: File | null) {
    const seq = ++seqRef.current;
    if (!next) {
      attachFile(inputRef.current, null);
      replacePreview(null);
      fileRef.current = null;
      setFile(null);
      setChecking(false);
      setError(null);
      onFileChangeRef.current?.(null);
      return;
    }

    setChecking(true);
    setError(null);
    const problem = await validatePdfFile(next);
    if (seq !== seqRef.current) return;

    if (problem) {
      attachFile(inputRef.current, fileRef.current);
      setChecking(false);
      setError(localizeMessage(dict, problem));
      if (!fileRef.current) {
        replacePreview(null);
        setFile(null);
        onFileChangeRef.current?.(null);
      }
      return;
    }

    fileRef.current = next;
    attachFile(inputRef.current, next);
    replacePreview(next);
    setFile(next);
    setChecking(false);
    setError(null);
    onFileChangeRef.current?.(next);
  }

  const assignRef = useRef(assign);

  useEffect(() => {
    assignRef.current = assign;
  });

  const { activate } = usePdfDropRegistration((next) => {
    void assignRef.current(next);
  }, dropLabel ?? dict.resume.dropPage);

  const [{ isOver, item }, drop] = useDrop(
    () => ({
      accept: NativeTypes.FILE,
      canDrop: () => true,
      drop: (dragItem: NativePdfDropItem) => {
        const files = dragItem.files ?? [];
        if (files.length !== 1) {
          setError(files.length > 1 ? dict.resume.dropOne : dict.extra.errMissing);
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
      {...stylex.props(styles.root)}
      onPointerDown={activate}
      onFocusCapture={activate}
    >
      <input
        ref={(node) => {
          inputRef.current = node;
          attachFile(node, fileRef.current);
        }}
        id={inputId}
        name={name}
        type="file"
        accept={PDF_ACCEPT}
        className="sr-only"
        onChange={(event) => void assign(event.target.files?.[0] ?? null)}
      />
      {file ? (
        <div
          className={`resume-dropzone has-file is-preview ${dragging ? "is-dragging" : ""} ${blocked ? "is-blocked" : ""}`}
        >
          <span className="pdf-drop-crop pdf-drop-crop-tl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-tr" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-bl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-br" aria-hidden="true" />
          <div className="resume-dropzone-ready">
            <span className="resume-dropzone-ready-mark">
              <Check aria-hidden="true" />
            </span>
            <div>
              <strong>{dict.extra.pdfReady}</strong>
              <small>{dict.extra.pdfReadyHint}</small>
            </div>
          </div>
          <div className="resume-dropzone-preview">
            {previewUrl ? (
              <EmbeddedPdf
                key={previewUrl}
                src={previewUrl}
                title={fill(dict.extra.previewOf, { name: file.name })}
                height={280}
                compact
              />
            ) : (
              <p>{dict.extra.openingPreview}</p>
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
                {formatBytes(file.size)} · {(pdfExtension(file.name) || "pdf").toUpperCase()} · {dict.extra.staysUntilSave}
              </small>
            </div>
            <Badge variant="secondary">{fill(dict.extra.percentOf, { used })}</Badge>
          </div>
          <Progress value={used} aria-label={fill(dict.extra.usesLimit, { name: file.name, used })} />
          <div {...stylex.props(styles.actions)}>
            <Button
              type="button"
              variant="outline"
              xstyle={styles.action}
              onClick={() => inputRef.current?.click()}
            >
              {dict.extra.replaceFile}
            </Button>
            <Button
              type="button"
              variant="ghost"
              xstyle={styles.action}
              onClick={() => void assign(null)}
            >
              <X />
              {dict.extra.removeFile}
            </Button>
          </div>
        </div>
      ) : (
        <label
          htmlFor={inputId}
          className={`resume-dropzone ${dragging ? "is-dragging" : ""} ${blocked ? "is-blocked" : ""} ${checking ? "is-checking" : ""}`}
        >
          <span className="pdf-drop-crop pdf-drop-crop-tl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-tr" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-bl" aria-hidden="true" />
          <span className="pdf-drop-crop pdf-drop-crop-br" aria-hidden="true" />
          <span className="resume-dropzone-rail" aria-hidden="true" />
          <span className="resume-dropzone-empty">
            <span className="resume-dropzone-icon">
              {checking ? <Spinner /> : <Upload aria-hidden="true" />}
            </span>
            <strong>
              {checking
                ? dict.resume.readingPdf
                : blocked
                  ? hover && !hover.ok
                    ? localizeMessage(dict, hover.reason)
                    : dict.extra.errNotPdf
                  : dragging
                    ? dict.resume.dropPdfAttach
                    : dict.resume.dropOrBrowse}
            </strong>
            <small>
              {checking ? dict.resume.checkingPdf : dict.resume.pdfHint}
              {!checking && currentFilename ? fill(dict.extra.currentFile, { name: currentFilename }) : ""}
            </small>
            <span className="resume-dropzone-formats">
              <Badge variant="outline">PDF</Badge>
              <Badge variant="outline">{dict.extra.maxMb}</Badge>
            </span>
          </span>
        </label>
      )}
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>{dict.extra.couldNotUse}</AlertTitle>
          <AlertDescription>{localizeMessage(dict, error)}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
