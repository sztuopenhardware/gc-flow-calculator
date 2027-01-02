import type {
  CalculatorInputs,
  CalculatorOutputs,
  ColumnGeometry,
} from '../physics/calculator';
import { STATIONARY_PHASE_LABELS } from '../physics/constants';
import { GASES, type GasId } from '../physics/gases';
import { formatFixed, fromPascals, getPressureUnitDecimals } from '../physics/units';
import type { Translations } from '../i18n/translations';

export interface SummaryItem {
  key: string;
  label: string;
  value: string;
  unit?: string;
  accent?: boolean;
}

export interface SummaryModel {
  title: string;
  refBadge: string;
  shortRefBadge: string;
  geometry: ColumnGeometry;
  valid: boolean;
  items: SummaryItem[];
  filename: string;
}

export const DEFAULT_MEMS_SUMMARY_ORDER = [
  'gas',
  'ovenTemp',
  'inletPressure',
  'outletFlowStp',
  'length',
  'width',
  'depth',
  'film',
  'equivId',
] as const;

export const DEFAULT_CIRCULAR_SUMMARY_ORDER = [
  'gas',
  'ovenTemp',
  'inletPressure',
  'outletFlowStp',
  'length',
  'id',
  'film',
] as const;

export function reorderKeys(
  keys: readonly string[],
  fromIndex: number,
  toIndex: number,
): string[] {
  if (
    fromIndex === toIndex ||
    fromIndex < 0 ||
    toIndex < 0 ||
    fromIndex >= keys.length ||
    toIndex >= keys.length
  ) {
    return [...keys];
  }
  const next = [...keys];
  const [moved] = next.splice(fromIndex, 1);
  next.splice(toIndex, 0, moved);
  return next;
}

export function applySummaryOrder(
  items: readonly SummaryItem[],
  customOrder?: readonly string[],
): SummaryItem[] {
  if (!customOrder || customOrder.length === 0) {
    return [...items];
  }
  const byKey = new Map(items.map((item) => [item.key, item]));
  const result: SummaryItem[] = [];
  const seen = new Set<string>();

  for (const key of customOrder) {
    if (seen.has(key)) continue;
    const item = byKey.get(key);
    if (item) {
      result.push(item);
      seen.add(key);
    }
  }
  for (const item of items) {
    if (!seen.has(item.key)) {
      result.push(item);
    }
  }
  return result;
}

export function isDefaultOrder(
  currentKeys: readonly string[],
  defaultKeys: readonly string[],
): boolean {
  if (currentKeys.length !== defaultKeys.length) return false;
  for (let i = 0; i < currentKeys.length; i++) {
    if (currentKeys[i] !== defaultKeys[i]) return false;
  }
  return true;
}

const GAS_FILE_TOKENS: Record<GasId, string> = {
  He: 'He',
  H2: 'H2',
  N2: 'N2',
  ArMe: 'ArCH4',
  Ar: 'Ar',
  Air: 'Air',
};

function formatCompactNumber(value: number, maxDecimals: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Number(value.toFixed(maxDecimals));
  return String(Object.is(rounded, -0) ? 0 : rounded);
}

/**
 * Builds the single source-of-truth parameter summary model shared by both
 * the compact single-line 3×3 card and the 3× native Canvas PNG exporter.
 */
export function buildSummaryModel(
  inputs: CalculatorInputs,
  outputs: CalculatorOutputs,
  t: Translations,
  customOrder?: readonly string[],
): SummaryModel {
  const isMems = inputs.geometry === 'rectangular';
  const title = isMems ? t.summaryTitleMems : t.summaryTitleCircular;

  const hasFilm = inputs.filmUm > 0;
  const stationaryPhase = inputs.stationaryPhase ?? 'cp-sil-5-cb';
  let refBadge = t.summaryStpBadge;
  let shortRefBadge = t.summaryStpShortBadge;
  if (inputs.outletMode === 'vacuum') {
    refBadge = `${refBadge} · ${t.outletVacuum}`;
    shortRefBadge = `${shortRefBadge} · ${t.outletVacuum}`;
  } else if (inputs.outletMode === 'custom') {
    refBadge = `${refBadge} · ${t.outletCustom}`;
    shortRefBadge = `${shortRefBadge} · ${t.outletCustom}`;
  }
  if (hasFilm) {
    const phaseLabel = STATIONARY_PHASE_LABELS[stationaryPhase];
    refBadge = `${refBadge} · ${phaseLabel}`;
    shortRefBadge = `${shortRefBadge} · ${phaseLabel}`;
  }

  const pressureDecimals = getPressureUnitDecimals(inputs.pressureUnit);
  const pressureGaugeValue = outputs.valid
    ? formatFixed(fromPascals(outputs.inletPressureGaugePa, inputs.pressureUnit), pressureDecimals)
    : '—';
  const outletFlowStpValue = outputs.valid
    ? formatFixed(outputs.outletFlowStpMlMin, 3)
    : '—';

  const baseItems: SummaryItem[] = [
    {
      key: 'gas',
      label: t.summaryCarrierGas,
      value: GASES[inputs.gasId].symbol,
    },
    {
      key: 'ovenTemp',
      label: t.summaryOvenTemp,
      value: formatFixed(inputs.ovenTempC, 1),
      unit: '°C',
    },
    {
      key: 'inletPressure',
      label: t.summaryInletPressure,
      value: pressureGaugeValue,
      unit: outputs.valid ? inputs.pressureUnit : undefined,
    },
    {
      key: 'outletFlowStp',
      label: t.summaryOutletFlowStp,
      value: outletFlowStpValue,
      unit: outputs.valid ? t.summaryUnitFlowStp : undefined,
      accent: true,
    },
  ];

  const items: SummaryItem[] = isMems
    ? [
        ...baseItems,
        {
          key: 'length',
          label: t.summaryLength,
          value: formatFixed(inputs.lengthM, 2),
          unit: 'm',
        },
        {
          key: 'width',
          label: hasFilm ? t.summaryEffWidth : t.summaryChannelWidth,
          value: hasFilm
            ? outputs.valid
              ? formatFixed(outputs.effectiveWidthUm, 1)
              : '—'
            : formatFixed(inputs.widthUm, 1),
          unit: hasFilm && !outputs.valid ? undefined : 'µm',
        },
        {
          key: 'depth',
          label: hasFilm ? t.summaryEffDepth : t.summaryEtchDepth,
          value: hasFilm
            ? outputs.valid
              ? formatFixed(outputs.effectiveDepthUm, 1)
              : '—'
            : formatFixed(inputs.depthUm, 1),
          unit: hasFilm && !outputs.valid ? undefined : 'µm',
        },
        {
          key: 'film',
          label: t.summaryFilmThickness,
          value: formatFixed(inputs.filmUm, 2),
          unit: 'µm',
        },
        {
          key: 'equivId',
          label: t.summaryEquivId,
          value: outputs.valid ? formatFixed(outputs.equivalentIdUm, 2) : '—',
          unit: outputs.valid ? 'µm' : undefined,
          accent: true,
        },
      ]
    : [
        ...baseItems,
        {
          key: 'length',
          label: t.summaryLength,
          value: formatFixed(inputs.lengthM, 1),
          unit: 'm',
        },
        {
          key: 'id',
          label: hasFilm ? t.summaryEffId : t.summaryInnerDiameter,
          value: hasFilm
            ? outputs.valid
              ? formatFixed(outputs.effectiveIdUm, 2)
              : '—'
            : formatFixed(inputs.idUm, 1),
          unit: hasFilm && !outputs.valid ? undefined : 'µm',
        },
        {
          key: 'film',
          label: t.summaryFilmThickness,
          value: formatFixed(inputs.filmUm, 2),
          unit: 'µm',
        },
      ];

  const prefix = isMems ? 'GC-MEMS' : 'GC-Capillary';
  const gasToken = GAS_FILE_TOKENS[inputs.gasId];
  const tempToken = `${formatCompactNumber(inputs.ovenTempC, 1)}C`;
  const lengthToken = `${formatCompactNumber(inputs.lengthM, 2)}m`;
  const filenameParts = [prefix, gasToken, tempToken];
  if (outputs.valid) {
    const pVal = formatCompactNumber(
      fromPascals(outputs.inletPressureGaugePa, inputs.pressureUnit),
      1,
    );
    filenameParts.push(`${pVal}${inputs.pressureUnit}`);
  }
  filenameParts.push(lengthToken);

  const orderedItems = applySummaryOrder(items, customOrder);

  return {
    title,
    refBadge,
    shortRefBadge,
    geometry: inputs.geometry,
    valid: outputs.valid,
    items: orderedItems,
    filename: `${filenameParts.join('-')}.png`,
  };
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
): void {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

const SANS_FONT =
  '"Microsoft YaHei", "PingFang SC", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
const MONO_FONT =
  'ui-monospace, "SFMono-Regular", "Cascadia Mono", Consolas, monospace';

/**
 * Renders a crisp pure-white 3× PNG blob (532px logical width → 1596px actual)
 * using single-line 3×3 key-value tiles. Excludes UI action buttons for PPT pasting.
 */
export async function renderSummaryCardPng(
  model: SummaryModel,
  scale = 3,
): Promise<Blob> {
  const cols = 3;
  const rows = Math.ceil(model.items.length / cols);
  const width = 532;
  const padX = 18;
  const padTop = 16;
  const headerH = 30;
  const headerGap = 12;
  const gap = 8;
  const tileH = 38;
  const padBottom = 18;

  const gridW = width - padX * 2;
  const tileW = (gridW - gap * (cols - 1)) / cols;
  const height = padTop + headerH + headerGap + rows * tileH + (rows - 1) * gap + padBottom;

  const canvas = document.createElement('canvas');
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);

  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas 2D context is unavailable');
  }
  ctx.scale(scale, scale);

  // Outer pure-white background & rounded card border
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);

  drawRoundedRect(ctx, 0.5, 0.5, width - 1, height - 1, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#D8DEE8';
  ctx.stroke();

  // Header accent bar + title
  const headerCenterY = padTop + headerH / 2;
  drawRoundedRect(ctx, padX, headerCenterY - 8, 3.5, 16, 1.75);
  ctx.fillStyle = '#0021A5';
  ctx.fill();

  ctx.font = `700 15px ${SANS_FONT}`;
  const titleWidth = ctx.measureText(model.title).width;
  ctx.fillStyle = '#1A2333';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(model.title, padX + 10, headerCenterY + 0.5);

  // Full STP reference badge pill on top right (shrink font & padding to avoid overlapping title)
  let badgePadX = 9;
  const maxBadgeW = width - padX - (padX + 10 + titleWidth + 10);
  let badgeFontSize = 10.5;
  let badgeTextW = 0;
  while (badgeFontSize >= 8.5) {
    ctx.font = `700 ${badgeFontSize}px ${MONO_FONT}`;
    badgeTextW = ctx.measureText(model.refBadge).width;
    if (badgeTextW + badgePadX * 2 <= maxBadgeW) break;
    badgeFontSize -= 0.5;
  }
  if (badgeTextW + badgePadX * 2 > maxBadgeW) {
    badgePadX = 7;
  }
  const badgeW = Math.min(badgeTextW + badgePadX * 2, Math.max(40, maxBadgeW));
  const badgeH = 21;
  const badgeX = width - padX - badgeW;
  const badgeY = headerCenterY - badgeH / 2;

  drawRoundedRect(ctx, badgeX, badgeY, badgeW, badgeH, 10.5);
  ctx.fillStyle = '#EDF1FC';
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#A6B9F0';
  ctx.stroke();

  ctx.fillStyle = '#0021A5';
  ctx.textAlign = 'center';
  ctx.fillText(model.refBadge, badgeX + badgeW / 2, headerCenterY + 0.5, badgeW - badgePadX * 2);

  // Subtle header divider
  const dividerY = padTop + headerH + 4;
  ctx.beginPath();
  ctx.moveTo(padX, dividerY);
  ctx.lineTo(width - padX, dividerY);
  ctx.strokeStyle = '#E6EAF2';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Single-line 3×N compact key-value tiles
  const gridStartY = padTop + headerH + headerGap;
  const innerPadX = 9;
  const innerW = tileW - innerPadX * 2;

  model.items.forEach((item, index) => {
    const col = index % cols;
    const row = Math.floor(index / cols);
    const x = padX + col * (tileW + gap);
    const y = gridStartY + row * (tileH + gap);
    const midY = y + tileH / 2;

    drawRoundedRect(ctx, x, y, tileW, tileH, 8);
    ctx.fillStyle = item.accent ? '#EEF3FD' : '#F7F9FC';
    ctx.fill();
    ctx.lineWidth = 1;
    ctx.strokeStyle = item.accent ? '#B8C9F5' : '#DCE3EE';
    ctx.stroke();

    // Label (left)
    ctx.font = `600 11.5px ${SANS_FONT}`;
    const labelW = ctx.measureText(item.label).width;
    ctx.fillStyle = '#525866';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(item.label, x + innerPadX, midY + 0.5);

    // Value + inline unit (right), auto-shrinking only if needed to prevent collision
    let valSize = 13;
    let unitSize = 10.5;
    const unitGap = item.unit ? 3 : 0;
    while (valSize > 10) {
      ctx.font = `700 ${valSize}px ${MONO_FONT}`;
      const vw = ctx.measureText(item.value).width;
      ctx.font = `600 ${unitSize}px ${MONO_FONT}`;
      const uw = item.unit ? ctx.measureText(item.unit).width : 0;
      if (labelW + 6 + vw + unitGap + uw <= innerW) break;
      valSize -= 0.5;
      unitSize = Math.max(9, unitSize - 0.5);
    }

    ctx.textAlign = 'right';
    ctx.textBaseline = 'middle';
    const rightEdge = x + tileW - innerPadX;
    let unitW = 0;

    if (item.unit) {
      ctx.font = `600 ${unitSize}px ${MONO_FONT}`;
      ctx.fillStyle = '#525866';
      ctx.fillText(item.unit, rightEdge, midY + 1);
      unitW = ctx.measureText(item.unit).width;
    }

    ctx.font = `700 ${valSize}px ${MONO_FONT}`;
    ctx.fillStyle = item.accent ? '#0021A5' : '#1D2433';
    ctx.fillText(item.value, rightEdge - (item.unit ? unitW + unitGap : 0), midY + 0.5);
  });

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(blob);
        } else {
          reject(new Error('PNG export failed'));
        }
      },
      'image/png',
    );
  });
}

/**
 * Copies the rendered 3× PNG image directly to the clipboard for pasting into PPT.
 * Returns 'unsupported' gracefully when ClipboardItem / image clipboard is unavailable.
 */
export async function copySummaryImage(
  model: SummaryModel,
): Promise<'copied' | 'unsupported'> {
  if (
    typeof navigator === 'undefined' ||
    !navigator.clipboard?.write ||
    typeof ClipboardItem === 'undefined'
  ) {
    return 'unsupported';
  }

  try {
    await navigator.clipboard.write([
      new ClipboardItem({
        'image/png': renderSummaryCardPng(model),
      }),
    ]);
    return 'copied';
  } catch {
    try {
      const blob = await renderSummaryCardPng(model);
      await navigator.clipboard.write([
        new ClipboardItem({
          'image/png': blob,
        }),
      ]);
      return 'copied';
    } catch {
      return 'unsupported';
    }
  }
}

/**
 * Generates and downloads the 3× PNG image with a parameter-encoded filename.
 */
export async function downloadSummaryPng(model: SummaryModel): Promise<void> {
  const blob = await renderSummaryCardPng(model);
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = model.filename;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
