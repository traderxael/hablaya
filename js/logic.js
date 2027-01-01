// HablaYa — Helpers puros (navegación de tarjetas, sesión, caché, HTML)

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function clampIndex(index, length) {
  if (!length || length < 1) return 0;
  const n = Number(index);
  if (!Number.isFinite(n) || n < 0) return 0;
  return Math.min(Math.floor(n), length - 1);
}

/**
 * After grading, a card may leave the filtered list (e.g. "Por repasar").
 * If it left, keep the same index so the next remaining card is shown.
 * If it stayed, advance to the following card.
 */
export function nextCardIndexAfterReview({ cardIndex, previousLength, nextLength, gradedCardStillPresent }) {
  if (!nextLength || nextLength < 1) return 0;
  const current = clampIndex(cardIndex, Math.max(previousLength, 1));
  if (gradedCardStillPresent) {
    return (current + 1) % nextLength;
  }
  if (current >= nextLength) return 0;
  return current;
}

export function shouldRenderTab(currentTab, expectedTab) {
  return currentTab === expectedTab;
}

export function shouldApplyExplainResult(session, token) {
  if (!session || !token) return false;
  return (
    session.token === token.sessionToken &&
    session.index === token.stepIndex &&
    Boolean(session.feedback) &&
    !session.summaryAwarded
  );
}

export function isHablayaCacheName(name) {
  return typeof name === 'string' && name.startsWith('hablaya-');
}

export function staleHablayaCaches(keys, currentCacheName) {
  return (keys || []).filter((key) => isHablayaCacheName(key) && key !== currentCacheName);
}

export function isSensitiveRequest(url) {
  try {
    const parsed = typeof url === 'string' ? new URL(url, 'https://example.invalid') : url;
    const path = parsed.pathname || '';
    return path.includes('/api/') || path.endsWith('/api');
  } catch {
    return false;
  }
}
