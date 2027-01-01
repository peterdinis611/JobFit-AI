"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useDrop } from "react-dnd";
import { NativeTypes } from "react-dnd-html5-backend";
import { FileText } from "@/components/icons";
import { toast } from "@/lib/toast";
import { localizeMessage } from "@/lib/i18n/messages";
import { useI18n } from "@/lib/i18n/provider";
import {
  firstNativeFile,
  inspectNativePdfDrop,
  type NativePdfDropItem,
} from "@/lib/resume/pdf-file";

type PdfDropTarget = {
  id: string;
  label: string;
  assign: (file: File) => void;
};

type PdfDropContextValue = {
  register: (target: PdfDropTarget) => () => void;
  activate: (id: string) => void;
  subscribeIncoming: (listener: () => void) => () => void;
};

const PdfDropContext = createContext<PdfDropContextValue | null>(null);

function hasDraggedFiles(event: DragEvent) {
  return Array.from(event.dataTransfer?.types ?? []).includes("Files");
}

function filesFromDrop(event: DragEvent) {
  return Array.from(event.dataTransfer?.files ?? []);
}

export function PdfDropScope({
  children,
  hint,
}: {
  children: ReactNode;
  hint?: string;
}) {
  const { dict } = useI18n();
  const resolvedHint = hint ?? dict.resume.dropPage;
  const targetsRef = useRef(new Map<string, PdfDropTarget>());
  const orderRef = useRef<string[]>([]);
  const activeIdRef = useRef<string | null>(null);
  const pendingRef = useRef<File | null>(null);
  const incomingRef = useRef(new Set<() => void>());
  const [activeLabel, setActiveLabel] = useState(resolvedHint);
  const [windowDrag, setWindowDrag] = useState(false);
  const [rejectReason, setRejectReason] = useState<string | null>(null);

  const refreshLabel = useCallback(() => {
    const active = activeIdRef.current
      ? targetsRef.current.get(activeIdRef.current)
      : null;
    setActiveLabel(active?.label ?? resolvedHint);
  }, [resolvedHint]);

  const notifyIncoming = useCallback(() => {
    incomingRef.current.forEach((listener) => listener());
  }, []);

  const deliver = useCallback(
    (file: File) => {
      const active =
        (activeIdRef.current
          ? targetsRef.current.get(activeIdRef.current)
          : null) ??
        (orderRef.current[0]
          ? targetsRef.current.get(orderRef.current[0])
          : null);

      notifyIncoming();
      if (!active) {
        pendingRef.current = file;
        return;
      }
      active.assign(file);
    },
    [notifyIncoming],
  );

  const register = useCallback(
    (target: PdfDropTarget) => {
      targetsRef.current.set(target.id, target);
      if (!orderRef.current.includes(target.id)) {
        orderRef.current.push(target.id);
      }
      if (!activeIdRef.current) {
        activeIdRef.current = target.id;
      }
      refreshLabel();

      const pending = pendingRef.current;
      if (pending && targetsRef.current.size === 1) {
        pendingRef.current = null;
        target.assign(pending);
      }

      return () => {
        targetsRef.current.delete(target.id);
        orderRef.current = orderRef.current.filter((id) => id !== target.id);
        if (activeIdRef.current === target.id) {
          activeIdRef.current = orderRef.current[0] ?? null;
        }
        refreshLabel();
      };
    },
    [refreshLabel],
  );

  const activate = useCallback(
    (id: string) => {
      if (!targetsRef.current.has(id)) return;
      activeIdRef.current = id;
      refreshLabel();
    },
    [refreshLabel],
  );

  const subscribeIncoming = useCallback((listener: () => void) => {
    incomingRef.current.add(listener);
    return () => {
      incomingRef.current.delete(listener);
    };
  }, []);

  const context = useMemo(
    () => ({ register, activate, subscribeIncoming }),
    [register, activate, subscribeIncoming],
  );

  const [{ isOver, canDrop, item }, drop] = useDrop(
    () => ({
      accept: NativeTypes.FILE,
      canDrop: () => true,
      drop: (dragItem: NativePdfDropItem, monitor) => {
        if (monitor.didDrop()) return;
        const files = dragItem.files ?? [];
        if (files.length !== 1) {
          const reason = files.length > 1 ? dict.resume.dropOne : dict.extra.errMissing;
          setRejectReason(reason);
          toast.error(reason);
          return;
        }
        const file = firstNativeFile(dragItem);
        if (file) {
          setRejectReason(null);
          deliver(file);
        }
      },
      collect: (monitor) => ({
        isOver: monitor.isOver({ shallow: false }),
        canDrop: monitor.canDrop(),
        item: monitor.getItem() as NativePdfDropItem | null,
      }),
    }),
    [deliver, dict],
  );

  useEffect(() => {
    let depth = 0;

    function onDragEnter(event: DragEvent) {
      if (!hasDraggedFiles(event)) return;
      depth += 1;
      setWindowDrag(true);
    }

    function onDragOver(event: DragEvent) {
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
    }

    function onDragLeave(event: DragEvent) {
      if (!hasDraggedFiles(event)) return;
      if (event.relatedTarget) {
        depth = Math.max(0, depth - 1);
        return;
      }
      depth = 0;
      setWindowDrag(false);
    }

    function onDrop(event: DragEvent) {
      depth = 0;
      setWindowDrag(false);
      if (!hasDraggedFiles(event)) return;
      event.preventDefault();
      const scope = document.querySelector("[data-pdf-drop-scope]");
      if (event.target instanceof Node && scope?.contains(event.target)) {
        return;
      }
      const files = filesFromDrop(event);
      if (files.length !== 1) {
        const reason =
          files.length > 1 ? dict.resume.dropOne : dict.extra.errMissing;
        setRejectReason(reason);
        toast.error(reason);
        return;
      }
      deliver(files[0]);
    }

    window.addEventListener("dragenter", onDragEnter);
    window.addEventListener("dragover", onDragOver);
    window.addEventListener("dragleave", onDragLeave);
    window.addEventListener("drop", onDrop);
    return () => {
      window.removeEventListener("dragenter", onDragEnter);
      window.removeEventListener("dragover", onDragOver);
      window.removeEventListener("dragleave", onDragLeave);
      window.removeEventListener("drop", onDrop);
    };
  }, [deliver, dict]);

  const hoverItem = item ? inspectNativePdfDrop(item) : null;
  const blocked = Boolean((isOver && !canDrop) || (hoverItem && !hoverItem.ok));
  const overlayReason =
    rejectReason ??
    (blocked
      ? hoverItem && !hoverItem.ok
        ? localizeMessage(dict, hoverItem.reason)
        : dict.extra.errNotPdf
      : null);
  const showOverlay = windowDrag || isOver;

  return (
    <PdfDropContext.Provider value={context}>
      <div
        ref={(node) => {
          drop(node);
        }}
        data-pdf-drop-scope=""
        className={`pdf-drop-scope ${showOverlay ? "is-dragging" : ""} ${blocked ? "is-blocked" : ""}`}
      >
        {children}
        {showOverlay ? (
          <div className="pdf-drop-overlay" aria-live="polite">
            <div className="pdf-drop-overlay-sheet">
              <span className="pdf-drop-crop pdf-drop-crop-tl" aria-hidden="true" />
              <span className="pdf-drop-crop pdf-drop-crop-tr" aria-hidden="true" />
              <span className="pdf-drop-crop pdf-drop-crop-bl" aria-hidden="true" />
              <span className="pdf-drop-crop pdf-drop-crop-br" aria-hidden="true" />
              <span className="pdf-drop-overlay-icon">
                <FileText aria-hidden="true" />
              </span>
              <strong>
                {overlayReason
                  ? overlayReason
                  : canDrop || !isOver
                    ? dict.resume.dropPdf
                    : dict.extra.errNotPdf}
              </strong>
              <small>{overlayReason ? dict.resume.singlePdf : activeLabel}</small>
            </div>
          </div>
        ) : null}
        {rejectReason && !showOverlay ? (
          <p className="sr-only" role="alert">
            {rejectReason}
          </p>
        ) : null}
      </div>
    </PdfDropContext.Provider>
  );
}

export function usePdfDropRegistration(
  assign: (file: File) => void,
  label?: string,
) {
  const { dict } = useI18n();
  const resolved = label ?? dict.resume.dropPage;
  const context = useContext(PdfDropContext);
  const id = useId();
  const assignRef = useRef(assign);

  useEffect(() => {
    assignRef.current = assign;
  }, [assign]);

  useEffect(() => {
    if (!context) return;
    return context.register({
      id,
      label: resolved,
      assign: (file) => assignRef.current(file),
    });
  }, [context, id, resolved]);

  return {
    activate: () => context?.activate(id),
  };
}

export function usePdfDropIncoming(listener: () => void) {
  const context = useContext(PdfDropContext);
  const listenerRef = useRef(listener);

  useEffect(() => {
    listenerRef.current = listener;
  }, [listener]);

  useEffect(() => {
    if (!context) return;
    return context.subscribeIncoming(() => listenerRef.current());
  }, [context]);
}
