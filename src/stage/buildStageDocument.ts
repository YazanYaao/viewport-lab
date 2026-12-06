import { OVERLAY_STYLES } from './stageOverlay';

export interface BuildStageDocumentOptions {
  showOverlay?: boolean;
}

export function buildStageDocument(
  htmlScaffold: string,
  css: string,
  options?: BuildStageDocumentOptions,
): string {
  // Prevent raw user CSS containing `</style>` from closing the <style> tag prematurely.
  const safeCss = css.replace(/<\/style/gi, '<\\/style');
  const overlayStyleBlock = options?.showOverlay
    ? `\n<style data-viewport-overlay="true">${OVERLAY_STYLES}</style>`
    : '';

  return `<!doctype html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    min-height: 100%;
    background: #0f172a;
    color: #e2e8f0;
  }
  ${safeCss}
</style>${overlayStyleBlock}
</head>
<body>${htmlScaffold}</body>
</html>`;
}
