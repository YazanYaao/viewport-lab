export function buildStageDocument(htmlScaffold: string, css: string): string {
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
  ${css}
</style>
</head>
<body>${htmlScaffold}</body>
</html>`;
}
