"use client";

import { useEffect, useId, useRef, useState } from "react";
import * as stylex from "@stylexjs/stylex";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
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
import { styles } from "@/styles/components/forms/resume-dropzone.stylex";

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

function CropMarks({ blocked }: { blocked?: boolean }) {
  return (
    <>
      <span aria-hidden="true" {...stylex.props(styles.crop, styles.cropTl, blocked && styles.cropBlocked)} />
      <span aria-hidden="true" {...stylex.props(styles.crop, styles.cropTr, blocked && styles.cropBlocked)} />
      <span aria-hidden="true" {...stylex.props(styles.crop, styles.cropBl, blocked && styles.cropBlocked)} />
      <span aria-hidden="true" {...stylex.props(styles.crop, styles.cropBr, blocked && styles.cropBlocked)} />
    </>
  );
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
  const reduce = useReducedMotion();
  const inputId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const seqRef = useRef(0);
  const fileRef = useRef<File | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [checking, setChecking] = useState(false);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [hot, setHot] = useState(false);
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
    void file;
    void checking;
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
  const lifted = !reduce && (hot || dragging);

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
      <AnimatePresence mode="wait" initial={false}>
        {file ? (
          <motion.div
            key="ready"
            initial={reduce ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: -10 }}
            transition={{ duration: 0.38, ease: [0.16, 1, 0.3, 1] }}
            {...stylex.props(
              styles.zone,
              styles.zoneFilled,
              dragging && styles.zoneDragging,
              blocked && styles.zoneBlocked,
            )}
          >
            <CropMarks blocked={blocked} />
            <motion.div
              initial={reduce ? false : { opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: reduce ? 0 : 0.08, duration: 0.32 }}
              {...stylex.props(styles.ready)}
            >
              <span {...stylex.props(styles.readyMark)}>
                <Check aria-hidden="true" {...stylex.props(styles.readySvg)} />
              </span>
              <div>
                <strong {...stylex.props(styles.readyTitle)}>{dict.extra.pdfReady}</strong>
                <small {...stylex.props(styles.hintLoose)}>{dict.extra.pdfReadyHint}</small>
              </div>
            </motion.div>
            <div data-resume-preview="" {...stylex.props(styles.preview)}>
              {previewUrl ? (
                <EmbeddedPdf
                  key={previewUrl}
                  src={previewUrl}
                  title={fill(dict.extra.previewOf, { name: file.name })}
                  height={280}
                  compact
                />
              ) : (
                <p {...stylex.props(styles.previewWait)}>{dict.extra.openingPreview}</p>
              )}
              {dragging || blocked ? (
                <span {...stylex.props(styles.shield, blocked && styles.shieldBlocked)} />
              ) : null}
            </div>
            <div {...stylex.props(styles.meta)}>
              <span {...stylex.props(styles.icon)}>
                <FileText aria-hidden="true" {...stylex.props(styles.iconSvg)} />
              </span>
              <div {...stylex.props(styles.metaCopy)}>
                <strong {...stylex.props(styles.fileName)}>{file.name}</strong>
                <small {...stylex.props(styles.hintLoose)}>
                  {formatBytes(file.size)} · {(pdfExtension(file.name) || "pdf").toUpperCase()} · {dict.extra.staysUntilSave}
                </small>
              </div>
              <span {...stylex.props(styles.badgeSlot)}>
                <Badge variant="secondary">{fill(dict.extra.percentOf, { used })}</Badge>
              </span>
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
          </motion.div>
        ) : (
          <motion.label
            key="empty"
            htmlFor={inputId}
            aria-busy={checking}
            initial={reduce ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={reduce ? undefined : { opacity: 0, y: 8 }}
            onMouseEnter={() => setHot(true)}
            onMouseLeave={() => setHot(false)}
            onFocus={() => setHot(true)}
            onBlur={() => setHot(false)}
            {...stylex.props(
              styles.zone,
              (hot || dragging) && styles.zoneHot,
              dragging && styles.zoneDragging,
              blocked && styles.zoneBlocked,
              checking && styles.zoneChecking,
            )}
          >
            <CropMarks blocked={blocked} />
            <motion.span
              aria-hidden="true"
              animate={
                reduce
                  ? undefined
                  : dragging
                    ? { rotate: 5.2, x: 16, y: 4 }
                    : lifted
                      ? { rotate: 4.1, x: 12, y: 2 }
                      : { rotate: [3.2, 4.2, 3.2], x: [8, 12, 8], y: [6, 9, 6] }
              }
              transition={
                dragging || lifted
                  ? { type: "spring", stiffness: 280, damping: 24 }
                  : { duration: 3.8, repeat: Infinity, ease: "easeInOut" }
              }
              {...stylex.props(styles.backSheet)}
            />
            <motion.span
              animate={
                reduce
                  ? undefined
                  : blocked
                    ? { x: [0, -7, 7, -4, 0], rotate: -1.2 }
                    : dragging
                      ? { y: -12, rotate: -2.4, scale: 1.025 }
                      : lifted
                        ? { y: -7, rotate: -0.35, scale: 1.01 }
                        : { y: [0, -5, 0], rotate: -1.6, scale: 1 }
              }
              transition={
                blocked
                  ? { duration: 0.38 }
                  : dragging || lifted
                    ? { type: "spring", stiffness: 380, damping: 26 }
                    : { duration: 3.8, repeat: Infinity, ease: "easeInOut" }
              }
              {...stylex.props(styles.sheet)}
            >
              <span aria-hidden="true" {...stylex.props(styles.fold)} />
              <span aria-hidden="true" {...stylex.props(styles.sheetLines)} />
              {checking || dragging ? <span aria-hidden="true" {...stylex.props(styles.scan)} /> : null}
              <span {...stylex.props(styles.icon, blocked && styles.iconBlocked)}>
                {checking ? (
                  <Spinner aria-hidden="true" />
                ) : (
                  <Upload aria-hidden="true" {...stylex.props(styles.iconSvg)} />
                )}
              </span>
              <span {...stylex.props(styles.copy)}>
                <strong {...stylex.props(styles.title)}>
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
                <small {...stylex.props(styles.hint)}>
                  {checking ? dict.resume.checkingPdf : dict.resume.pdfHint}
                  {!checking && currentFilename ? fill(dict.extra.currentFile, { name: currentFilename }) : ""}
                </small>
                <span {...stylex.props(styles.formats)}>
                  <Badge variant="outline">PDF</Badge>
                  <Badge variant="outline">{dict.extra.maxMb}</Badge>
                </span>
              </span>
            </motion.span>
          </motion.label>
        )}
      </AnimatePresence>
      {error ? (
        <Alert variant="destructive">
          <AlertTitle>{dict.extra.couldNotUse}</AlertTitle>
          <AlertDescription>{localizeMessage(dict, error)}</AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
