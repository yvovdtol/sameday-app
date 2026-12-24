/**
 * Where an explanation bubble goes. The highlighted element (the "hole") is
 * never covered: the bubble sits below it when it fits, otherwise above it,
 * and when neither side has room (small screen, large text, long
 * translation) it takes the larger side and its text scrolls.
 */
export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface BubblePlacement {
  side: 'below' | 'above';
  top: number;
  left: number;
  width: number;
  /** Bubble taller than this scrolls inside. */
  maxHeight: number;
  /** Horizontal position of the little pointer, relative to the bubble. */
  arrowX: number;
  hole: Rect;
}

export const HOLE_PADDING = 6;
const GAP = 14;
const EDGE = 12;
const MAX_WIDTH = 380;

export function holeFor(target: Rect): Rect {
  return {
    x: target.x - HOLE_PADDING,
    y: target.y - HOLE_PADDING,
    width: target.width + HOLE_PADDING * 2,
    height: target.height + HOLE_PADDING * 2,
  };
}

/** Space left above and below the highlighted element, inside the safe area. */
export function spaceAround(screen: { width: number; height: number }, insets: { top: number; bottom: number }, hole: Rect) {
  return {
    below: Math.max(0, screen.height - insets.bottom - EDGE - (hole.y + hole.height + GAP)),
    above: Math.max(0, hole.y - GAP - insets.top - EDGE),
  };
}

export function placeBubble(
  screen: { width: number; height: number },
  insets: { top: number; bottom: number },
  target: Rect,
  bubbleHeight: number,
  /** 'above': what is below the element must stay free (e.g. the button under a question). */
  only?: 'above',
): BubblePlacement {
  const hole = holeFor(target);
  const { below, above } = spaceAround(screen, insets, hole);
  const width = bubbleWidth(screen.width);
  const left = (screen.width - width) / 2;
  const center = target.x + target.width / 2 - left;
  const arrowX = Math.min(width - 28, Math.max(28, center));
  const side: 'below' | 'above' =
    only === 'above'
      ? 'above'
      : bubbleHeight <= below
        ? 'below'
        : bubbleHeight <= above
          ? 'above'
          : below >= above
            ? 'below'
            : 'above';
  const maxHeight = side === 'below' ? below : above;
  const shown = Math.min(bubbleHeight, maxHeight);
  const top = side === 'below' ? hole.y + hole.height + GAP : hole.y - GAP - shown;
  return { side, top, left, width, maxHeight, arrowX, hole };
}

/** Whether the element is fully on screen, with room for at least a small bubble. */
export function targetUsable(
  screen: { width: number; height: number },
  insets: { top: number; bottom: number },
  target: Rect,
  only?: 'above',
) {
  const hole = holeFor(target);
  if (target.width <= 0 || target.height <= 0) return false;
  if (hole.y < insets.top || hole.y + hole.height > screen.height - insets.bottom) return false;
  const { below, above } = spaceAround(screen, insets, hole);
  return (only === 'above' ? above : Math.max(below, above)) >= 160;
}

/** Whether the element is on screen and the whole bubble fits above or below it. */
export function bubbleFits(
  screen: { width: number; height: number },
  insets: { top: number; bottom: number },
  target: Rect,
  bubbleHeight: number,
  only?: 'above',
) {
  if (!targetUsable(screen, insets, target, only)) return false;
  const { below, above } = spaceAround(screen, insets, holeFor(target));
  return (only === 'above' ? above : Math.max(below, above)) >= bubbleHeight;
}

/** Width of the bubble on this screen. */
export const bubbleWidth = (screenWidth: number) => Math.min(screenWidth - EDGE * 2 - 4, MAX_WIDTH);
