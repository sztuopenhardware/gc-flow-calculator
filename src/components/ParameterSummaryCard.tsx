import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import { Check, ClipboardList, Copy, Download, RotateCcw } from 'lucide-react';
import type {
  CalculatorInputs,
  CalculatorOutputs,
  ColumnGeometry,
} from '../physics/calculator';
import type { Translations } from '../i18n/translations';
import {
  DEFAULT_CIRCULAR_SUMMARY_ORDER,
  DEFAULT_MEMS_SUMMARY_ORDER,
  buildSummaryModel,
  copySummaryImage,
  downloadSummaryPng,
  isDefaultOrder,
  reorderKeys,
} from '../utils/summaryExport';

interface ParameterSummaryCardProps {
  t: Translations;
  inputs: CalculatorInputs;
  outputs: CalculatorOutputs;
}

type CopyState = 'idle' | 'copied' | 'unsupported';

interface ActiveDrag {
  pointerId: number;
  key: string;
  label: string;
  fromIndex: number;
  targetIndex: number;
  startX: number;
  startY: number;
  active: boolean;
  rects: DOMRect[];
  keys: string[];
  gridBounds: { left: number; top: number; right: number; bottom: number };
}

const STORAGE_KEYS: Record<ColumnGeometry, string> = {
  rectangular: 'gc-flow-summary-order-rectangular',
  circular: 'gc-flow-summary-order-circular',
};

function loadSavedOrder(geometry: ColumnGeometry): string[] | undefined {
  if (typeof window === 'undefined') return undefined;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS[geometry]);
    if (!raw) return undefined;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.every((item) => typeof item === 'string')) {
      return parsed;
    }
  } catch {
    // Ignore storage access or parse failures gracefully.
  }
  return undefined;
}

function saveOrder(geometry: ColumnGeometry, order: string[] | undefined): void {
  if (typeof window === 'undefined') return;
  try {
    if (!order) {
      window.localStorage.removeItem(STORAGE_KEYS[geometry]);
    } else {
      window.localStorage.setItem(STORAGE_KEYS[geometry], JSON.stringify(order));
    }
  } catch {
    // Ignore storage write failures (e.g. private browsing quota).
  }
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function formatMessage(
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

function findDropIndex(
  clientX: number,
  clientY: number,
  rects: DOMRect[],
  bounds: { left: number; top: number; right: number; bottom: number },
): number {
  const cx = Math.max(bounds.left, Math.min(bounds.right, clientX));
  const cy = Math.max(bounds.top, Math.min(bounds.bottom, clientY));

  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    if (cx >= r.left && cx <= r.right && cy >= r.top && cy <= r.bottom) {
      return i;
    }
  }

  let bestIndex = 0;
  let bestDist = Infinity;
  for (let i = 0; i < rects.length; i++) {
    const r = rects[i];
    const rx = r.left + r.width / 2;
    const ry = r.top + r.height / 2;
    const dist = (cx - rx) * (cx - rx) + (cy - ry) * (cy - ry);
    if (dist < bestDist) {
      bestDist = dist;
      bestIndex = i;
    }
  }
  return bestIndex;
}

export function ParameterSummaryCard({
  t,
  inputs,
  outputs,
}: ParameterSummaryCardProps) {
  const [orders, setOrders] = useState<Partial<Record<ColumnGeometry, string[]>>>(() => ({
    rectangular: loadSavedOrder('rectangular'),
    circular: loadSavedOrder('circular'),
  }));
  const [copyState, setCopyState] = useState<CopyState>('idle');
  const [busy, setBusy] = useState(false);
  const [draggingKey, setDraggingKey] = useState<string | null>(null);
  const [dropTargetKey, setDropTargetKey] = useState<string | null>(null);
  const [grabbedKey, setGrabbedKey] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState('');

  const timerRef = useRef<number | null>(null);
  const announceTimerRef = useRef<number | null>(null);
  const tileRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const prevRectsRef = useRef<Map<string, DOMRect> | null>(null);
  const dragRef = useRef<ActiveDrag | null>(null);
  const preGrabOrderRef = useRef<string[] | undefined>(undefined);
  const grabbedMovedRef = useRef(false);
  const refocusingRef = useRef(false);
  const escapeHandlerRef = useRef<((e: KeyboardEvent) => void) | null>(null);

  const model = useMemo(
    () => buildSummaryModel(inputs, outputs, t, orders[inputs.geometry]),
    [inputs, outputs, t, orders],
  );
  const defaultOrder: readonly string[] =
    inputs.geometry === 'rectangular'
      ? DEFAULT_MEMS_SUMMARY_ORDER
      : DEFAULT_CIRCULAR_SUMMARY_ORDER;
  const currentKeys = useMemo(
    () => model.items.map((item) => item.key),
    [model.items],
  );
  const customized = !isDefaultOrder(currentKeys, defaultOrder);

  const announce = useCallback((message: string) => {
    if (announceTimerRef.current !== null) {
      window.clearTimeout(announceTimerRef.current);
    }
    setStatusMsg('');
    announceTimerRef.current = window.setTimeout(() => {
      setStatusMsg(message);
      announceTimerRef.current = null;
    }, 30);
  }, []);

  const captureRects = useCallback(() => {
    const rects = new Map<string, DOMRect>();
    for (const [key, el] of tileRefs.current.entries()) {
      el.getAnimations?.().forEach((anim) => anim.finish());
      rects.set(key, el.getBoundingClientRect());
    }
    prevRectsRef.current = rects;
  }, []);

  const commitOrder = useCallback(
    (geometry: ColumnGeometry, nextOrder: string[] | undefined) => {
      setOrders((prev) => ({ ...prev, [geometry]: nextOrder }));
      saveOrder(geometry, nextOrder);
    },
    [],
  );

  // FLIP animation after any DOM reorder (drop, keyboard move, reset)
  useLayoutEffect(() => {
    const prevRects = prevRectsRef.current;
    if (!prevRects) return;
    prevRectsRef.current = null;

    if (prefersReducedMotion()) return;

    for (const [key, el] of tileRefs.current.entries()) {
      const oldRect = prevRects.get(key);
      if (!oldRect) continue;
      const newRect = el.getBoundingClientRect();
      const dx = oldRect.left - newRect.left;
      const dy = oldRect.top - newRect.top;
      if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;

      el.animate?.(
        [
          { translate: `${dx}px ${dy}px` },
          { translate: '0px 0px' },
        ],
        {
          duration: 180,
          easing: 'cubic-bezier(0.2, 0, 0, 1)',
        },
      );
    }
  }, [currentKeys]);

  // Cancel active drag cleanly if geometry switches mid-drag
  const cleanupDragVisuals = useCallback((key: string | null) => {
    document.documentElement.classList.remove('is-reordering-summary');
    if (key) {
      const el = tileRefs.current.get(key);
      if (el) el.style.translate = '';
    }
    if (escapeHandlerRef.current) {
      window.removeEventListener('keydown', escapeHandlerRef.current);
      escapeHandlerRef.current = null;
    }
    setDraggingKey(null);
    setDropTargetKey(null);
  }, []);

  const cancelPointerDrag = useCallback(
    (announceCancel: boolean) => {
      const drag = dragRef.current;
      if (!drag) return;
      dragRef.current = null;

      const el = tileRefs.current.get(drag.key);
      const paintedRect = drag.active && el ? el.getBoundingClientRect() : null;
      const slotRect = drag.rects[drag.fromIndex];

      cleanupDragVisuals(drag.key);

      if (el && el.hasPointerCapture?.(drag.pointerId)) {
        try {
          el.releasePointerCapture(drag.pointerId);
        } catch {
          // Pointer capture may already be released.
        }
      }

      if (paintedRect && slotRect && !prefersReducedMotion() && el) {
        const dx = paintedRect.left - slotRect.left;
        const dy = paintedRect.top - slotRect.top;
        if (Math.abs(dx) >= 0.5 || Math.abs(dy) >= 0.5) {
          el.animate?.(
            [
              { translate: `${dx}px ${dy}px` },
              { translate: '0px 0px' },
            ],
            {
              duration: 180,
              easing: 'cubic-bezier(0.2, 0, 0, 1)',
            },
          );
        }
      }

      if (announceCancel && drag.active) {
        announce(t.summaryAnnounceCancelled);
      }
    },
    [announce, cleanupDragVisuals, t.summaryAnnounceCancelled],
  );

  useEffect(() => {
    setGrabbedKey(null);
    cancelPointerDrag(false);
  }, [inputs.geometry, cancelPointerDrag]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      if (announceTimerRef.current !== null) window.clearTimeout(announceTimerRef.current);
      cleanupDragVisuals(dragRef.current?.key ?? null);
    };
  }, [cleanupDragVisuals]);

  const scheduleReset = useCallback((ms = 2200) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setCopyState('idle');
      timerRef.current = null;
    }, ms);
  }, []);

  const handleCopyImage = useCallback(async () => {
    if (!model.valid || busy) return;
    setBusy(true);
    try {
      const result = await copySummaryImage(model);
      setCopyState(result);
      scheduleReset(result === 'copied' ? 2000 : 2800);
    } finally {
      setBusy(false);
    }
  }, [busy, model, scheduleReset]);

  const handleSavePng = useCallback(async () => {
    if (!model.valid || busy) return;
    setBusy(true);
    try {
      await downloadSummaryPng(model);
    } finally {
      setBusy(false);
    }
  }, [busy, model]);

  const handleResetOrder = useCallback(() => {
    captureRects();
    setGrabbedKey(null);
    commitOrder(inputs.geometry, undefined);
    announce(t.summaryAnnounceReset);
  }, [announce, captureRects, commitOrder, inputs.geometry, t.summaryAnnounceReset]);

  const handleTilePointerDown = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>, key: string, label: string, index: number) => {
      if (e.button !== 0 || dragRef.current) return;

      const keysSnapshot = model.items.map((item) => item.key);
      const rects: DOMRect[] = [];
      let left = Infinity;
      let top = Infinity;
      let right = -Infinity;
      let bottom = -Infinity;

      for (const k of keysSnapshot) {
        const el = tileRefs.current.get(k);
        if (!el) return;
        el.getAnimations?.().forEach((anim) => anim.finish());
        const r = el.getBoundingClientRect();
        rects.push(r);
        left = Math.min(left, r.left);
        top = Math.min(top, r.top);
        right = Math.max(right, r.right);
        bottom = Math.max(bottom, r.bottom);
      }

      dragRef.current = {
        pointerId: e.pointerId,
        key,
        label,
        fromIndex: index,
        targetIndex: index,
        startX: e.clientX,
        startY: e.clientY,
        active: false,
        rects,
        keys: keysSnapshot,
        gridBounds: { left, top, right, bottom },
      };

      try {
        e.currentTarget.setPointerCapture(e.pointerId);
      } catch {
        // Proceed even if capture isn't supported.
      }

      const onEscape = (ev: KeyboardEvent) => {
        if (ev.key === 'Escape') {
          ev.preventDefault();
          cancelPointerDrag(true);
        }
      };
      escapeHandlerRef.current = onEscape;
      window.addEventListener('keydown', onEscape);
    },
    [cancelPointerDrag, model.items],
  );

  const handleTilePointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (!drag || e.pointerId !== drag.pointerId) return;

    const dx = e.clientX - drag.startX;
    const dy = e.clientY - drag.startY;
    if (!drag.active) {
      if (Math.hypot(dx, dy) < 4) return;
      drag.active = true;
      setGrabbedKey(null);
      setDraggingKey(drag.key);
      document.documentElement.classList.add('is-reordering-summary');
    }

    const el = tileRefs.current.get(drag.key);
    if (el) {
      el.style.translate = `${dx}px ${dy}px`;
    }

    const nextTarget = findDropIndex(e.clientX, e.clientY, drag.rects, drag.gridBounds);
    drag.targetIndex = nextTarget;
    setDropTargetKey(nextTarget !== drag.fromIndex ? drag.keys[nextTarget] : null);
  }, []);

  const handleTilePointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      const drag = dragRef.current;
      if (!drag || e.pointerId !== drag.pointerId) return;
      dragRef.current = null;

      const el = tileRefs.current.get(drag.key);
      const shouldReorder = drag.active && drag.targetIndex !== drag.fromIndex;

      if (shouldReorder) {
        const rects = new Map<string, DOMRect>();
        for (const k of drag.keys) {
          const tileEl = tileRefs.current.get(k);
          if (!tileEl) continue;
          rects.set(k, tileEl.getBoundingClientRect());
        }
        prevRectsRef.current = rects;
      }

      cleanupDragVisuals(drag.key);

      if (el && el.hasPointerCapture?.(drag.pointerId)) {
        try {
          el.releasePointerCapture(drag.pointerId);
        } catch {
          // Ignore if already released.
        }
      }

      if (shouldReorder) {
        const nextOrder = reorderKeys(drag.keys, drag.fromIndex, drag.targetIndex);
        commitOrder(inputs.geometry, nextOrder);
        announce(
          formatMessage(t.summaryAnnounceMoved, {
            label: drag.label,
            pos: drag.targetIndex + 1,
          }),
        );
      }
    },
    [announce, cleanupDragVisuals, commitOrder, inputs.geometry, t.summaryAnnounceMoved],
  );

  const handleTilePointerCancel = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (dragRef.current?.pointerId === e.pointerId) {
        cancelPointerDrag(true);
      }
    },
    [cancelPointerDrag],
  );

  const handleTileLostCapture = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (dragRef.current?.pointerId === e.pointerId) {
        cancelPointerDrag(false);
      }
    },
    [cancelPointerDrag],
  );

  const handleTileKeyDown = useCallback(
    (e: ReactKeyboardEvent<HTMLDivElement>, key: string, label: string, index: number) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        if (grabbedKey === key) {
          setGrabbedKey(null);
          if (grabbedMovedRef.current) {
            announce(
              formatMessage(t.summaryAnnounceDropped, {
                label,
                pos: index + 1,
              }),
            );
          }
          grabbedMovedRef.current = false;
        } else {
          preGrabOrderRef.current = orders[inputs.geometry]
            ? [...orders[inputs.geometry]!]
            : undefined;
          grabbedMovedRef.current = false;
          setGrabbedKey(key);
          announce(formatMessage(t.summaryAnnounceGrabbed, { label }));
        }
        return;
      }

      if (grabbedKey !== key) return;

      if (e.key === 'Escape') {
        e.preventDefault();
        captureRects();
        commitOrder(inputs.geometry, preGrabOrderRef.current);
        setGrabbedKey(null);
        grabbedMovedRef.current = false;
        refocusingRef.current = true;
        window.requestAnimationFrame(() => {
          tileRefs.current.get(key)?.focus({ preventScroll: true });
          refocusingRef.current = false;
        });
        announce(t.summaryAnnounceCancelled);
        return;
      }

      const cols = typeof window !== 'undefined' && window.innerWidth <= 520 ? 2 : 3;
      const len = currentKeys.length;
      let targetIndex = -1;
      if (e.key === 'ArrowLeft' && index > 0) targetIndex = index - 1;
      else if (e.key === 'ArrowRight' && index < len - 1) targetIndex = index + 1;
      else if (e.key === 'ArrowUp' && index - cols >= 0) targetIndex = index - cols;
      else if (e.key === 'ArrowDown' && index + cols < len) targetIndex = index + cols;

      if (targetIndex < 0) return;

      e.preventDefault();
      captureRects();
      grabbedMovedRef.current = true;
      const nextOrder = reorderKeys(currentKeys, index, targetIndex);
      commitOrder(inputs.geometry, nextOrder);
      refocusingRef.current = true;
      window.requestAnimationFrame(() => {
        tileRefs.current.get(key)?.focus({ preventScroll: true });
        refocusingRef.current = false;
      });
      announce(
        formatMessage(t.summaryAnnounceMoved, {
          label,
          pos: targetIndex + 1,
        }),
      );
    },
    [
      announce,
      captureRects,
      commitOrder,
      currentKeys,
      grabbedKey,
      inputs.geometry,
      orders,
      t.summaryAnnounceCancelled,
      t.summaryAnnounceDropped,
      t.summaryAnnounceGrabbed,
      t.summaryAnnounceMoved,
    ],
  );

  const handleTileBlur = useCallback(
    (key: string) => {
      if (refocusingRef.current) return;
      if (grabbedKey === key) {
        setGrabbedKey(null);
        grabbedMovedRef.current = false;
      }
    },
    [grabbedKey],
  );

  const copyLabel =
    copyState === 'copied'
      ? t.summaryCopiedImage
      : copyState === 'unsupported'
        ? t.summaryCopyFallback
        : t.summaryCopyImage;

  return (
    <section
      className="card summary-card"
      aria-labelledby="summary-card-title"
      data-testid="parameter-summary-card"
    >
      <div className="summary-card-header">
        <div className="summary-card-heading">
          <h2 id="summary-card-title" className="section-title">
            <ClipboardList size={17} aria-hidden="true" />
            <span>{model.title}</span>
          </h2>
          <span className="ref-pill mono">{model.shortRefBadge}</span>
        </div>

        <div className="summary-card-actions">
          {customized && (
            <button
              type="button"
              className="pill-action-btn summary-action-btn summary-icon-btn"
              onClick={handleResetOrder}
              aria-label={t.summaryResetOrder}
              title={t.summaryResetOrder}
              data-testid="summary-reset-order"
            >
              <RotateCcw size={13} aria-hidden="true" />
            </button>
          )}

          <button
            type="button"
            className={`pill-action-btn summary-action-btn ${copyState === 'copied' ? 'is-success' : ''}`}
            disabled={!model.valid || busy}
            onClick={handleCopyImage}
            title={!model.valid ? t.summaryInvalidNotice : t.summaryCopyImage}
          >
            {copyState === 'copied' ? (
              <Check size={13} aria-hidden="true" />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
            <span>{copyLabel}</span>
          </button>

          <button
            type="button"
            className="pill-action-btn pill-action-accent summary-action-btn"
            disabled={!model.valid || busy}
            onClick={handleSavePng}
            title={!model.valid ? t.summaryInvalidNotice : t.summarySavePng}
          >
            <Download size={13} aria-hidden="true" />
            <span>{t.summarySavePng}</span>
          </button>

          <span className="visually-hidden" role="status" aria-live="polite">
            {statusMsg || (copyState === 'idle' ? '' : copyLabel)}
          </span>
        </div>
      </div>

      <dl className="summary-grid" data-geometry={model.geometry}>
        {model.items.map((item, index) => {
          const fullText = `${item.label}: ${item.value}${item.unit ? ` ${item.unit}` : ''} (${t.summaryDragHint})`;
          const classes = [
            'summary-tile',
            item.accent ? 'is-accent' : '',
            draggingKey === item.key ? 'is-dragging' : '',
            dropTargetKey === item.key ? 'is-drop-target' : '',
            grabbedKey === item.key ? 'is-grabbed' : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <div
              key={item.key}
              ref={(el) => {
                if (el) tileRefs.current.set(item.key, el);
                else tileRefs.current.delete(item.key);
              }}
              className={classes}
              data-testid={`summary-item-${item.key}`}
              tabIndex={0}
              aria-roledescription={t.summaryTileRoleDesc}
              aria-pressed={grabbedKey === item.key ? true : undefined}
              title={fullText}
              onPointerDown={(e) => handleTilePointerDown(e, item.key, item.label, index)}
              onPointerMove={handleTilePointerMove}
              onPointerUp={handleTilePointerUp}
              onPointerCancel={handleTilePointerCancel}
              onLostPointerCapture={handleTileLostCapture}
              onKeyDown={(e) => handleTileKeyDown(e, item.key, item.label, index)}
              onBlur={() => handleTileBlur(item.key)}
            >
              <dt className="summary-tile-label">{item.label}</dt>
              <dd className="summary-tile-value mono">
                <span>{item.value}</span>
                {item.unit && <span className="summary-tile-unit">{item.unit}</span>}
              </dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
