import type {
  CheckDefinition,
  CheckMeasurementContext,
  CheckResult,
} from '../curriculum/types';
import { buildStageDocument } from '../stage/buildStageDocument';

export interface CheckRunnerOptions {
  measureAtBreakpoint?: (
    htmlScaffold: string,
    css: string,
    width: number,
    height: number,
  ) => Promise<CheckMeasurementContext>;
}

const DEFAULT_MEASUREMENT_HEIGHT = 640;

async function runWithOffscreenIframe<T>(
  htmlScaffold: string,
  css: string,
  fn: (measure: (width: number, height: number) => CheckMeasurementContext) => T,
): Promise<T> {
  const iframe = document.createElement('iframe');
  iframe.setAttribute('aria-hidden', 'true');
  iframe.setAttribute('sandbox', 'allow-same-origin');
  iframe.style.position = 'fixed';
  iframe.style.left = '-99999px';
  iframe.style.top = '-99999px';
  iframe.style.visibility = 'hidden';
  iframe.style.pointerEvents = 'none';
  iframe.style.border = '0';

  document.body.appendChild(iframe);

  try {
    const doc = iframe.contentDocument;
    const win = iframe.contentWindow;
    if (!doc || !win) {
      throw new Error('Unable to initialize off-screen measurement Stage');
    }

    doc.open();
    doc.write(buildStageDocument(htmlScaffold, css));
    doc.close();

    return fn((width, height) => {
      iframe.style.width = `${width}px`;
      iframe.style.height = `${height}px`;
      // Force synchronous layout calculation before reading computed styles/rects.
      void doc.body?.offsetWidth;
      return { doc, win, breakpointWidth: width };
    });
  } finally {
    iframe.remove();
  }
}

export async function runChallengeChecks(
  htmlScaffold: string,
  css: string,
  checks: CheckDefinition[],
  options?: CheckRunnerOptions,
): Promise<CheckResult[]> {
  if (checks.length === 0) return [];

  const evaluateCheck = (
    check: CheckDefinition,
    ctx: CheckMeasurementContext,
  ): CheckResult => {
    try {
      const outcome = check.evaluate(ctx);
      return {
        checkId: check.id,
        label: check.label,
        breakpoint: check.breakpoint,
        passed: outcome.passed,
        reason: outcome.passed ? undefined : outcome.reason,
      };
    } catch (err) {
      return {
        checkId: check.id,
        label: check.label,
        breakpoint: check.breakpoint,
        passed: false,
        reason: err instanceof Error ? err.message : 'Check evaluation failed',
      };
    }
  };

  if (options?.measureAtBreakpoint) {
    const contextCache = new Map<string, CheckMeasurementContext>();
    const results: CheckResult[] = [];
    for (const check of checks) {
      const height = check.height ?? DEFAULT_MEASUREMENT_HEIGHT;
      const cacheKey = `${check.breakpoint}x${height}`;
      let ctx = contextCache.get(cacheKey);
      if (!ctx) {
        ctx = await options.measureAtBreakpoint(htmlScaffold, css, check.breakpoint, height);
        contextCache.set(cacheKey, ctx);
      }
      results.push(evaluateCheck(check, ctx));
    }
    return results;
  }

  return runWithOffscreenIframe(htmlScaffold, css, (measure) => {
    const contextCache = new Map<string, CheckMeasurementContext>();
    return checks.map((check) => {
      const height = check.height ?? DEFAULT_MEASUREMENT_HEIGHT;
      const cacheKey = `${check.breakpoint}x${height}`;
      let ctx = contextCache.get(cacheKey);
      if (!ctx) {
        ctx = measure(check.breakpoint, height);
        contextCache.set(cacheKey, ctx);
      }
      return evaluateCheck(check, ctx);
    });
  });
}
