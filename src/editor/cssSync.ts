import { cssLanguage } from '@codemirror/lang-css';
import type { SyntaxNode } from '@lezer/common';

export interface VisualControlsState {
  gap: number;
  breakpoint: number;
  cardMinWidth: number;
  flexDirection: 'row' | 'column';
  wrap: boolean;
}

export interface CssDiagnostic {
  from: number;
  to: number;
  message: string;
}

export const DEFAULT_CONTROLS: VisualControlsState = {
  gap: 16,
  breakpoint: 640,
  cardMinWidth: 200,
  flexDirection: 'row',
  wrap: true,
};

interface TextSpan {
  from: number;
  to: number;
  text: string;
}

interface ParsedDeclaration {
  property: string;
  value: TextSpan;
}

interface ParsedRule {
  selector: string;
  blockFrom: number;
  blockTo: number;
  declarations: ParsedDeclaration[];
}

interface ParsedMediaFeature {
  featureName: string;
  value: TextSpan;
}

interface TextEdit {
  from: number;
  to: number;
  insert: string;
}

const PRIMARY_LAYOUT_SELECTORS = new Set([
  '.card-row',
  '.card-grid',
  '.split-header',
  '.navbar',
  '.profile-card',
]);

const PX_TOKEN_RE = /(\d+(?:\.\d+)?)px/i;
const MINMAX_PX_RE = /(minmax\(\s*)(\d+(?:\.\d+)?)px/i;

export function findCssSyntaxDiagnostics(css: string): CssDiagnostic[] {
  const tree = cssLanguage.parser.parse(css);
  const diagnostics: CssDiagnostic[] = [];
  const cursor = tree.cursor();

  do {
    if (cursor.type.isError) {
      const from = cursor.from;
      const to = Math.min(css.length, Math.max(cursor.to, from + 1));
      diagnostics.push({
        from,
        to,
        message: 'Incomplete or invalid CSS syntax',
      });
    }
  } while (cursor.next());

  return diagnostics;
}

function parseRuleNode(ruleNode: SyntaxNode, css: string): ParsedRule | null {
  const blockNode = ruleNode.getChild('Block');
  if (!blockNode) return null;

  const selector = css.slice(ruleNode.from, blockNode.from).trim();
  const declarations: ParsedDeclaration[] = [];

  for (let child = blockNode.firstChild; child; child = child.nextSibling) {
    if (child.name !== 'Declaration') continue;
    const propNode = child.getChild('PropertyName');
    const colonNode = child.getChild(':');
    if (!propNode || !colonNode) continue;

    const rawSlice = css.slice(colonNode.to, child.to);
    const leadingWs = rawSlice.length - rawSlice.trimStart().length;
    const trailingWs = rawSlice.length - rawSlice.trimEnd().length;
    const from = colonNode.to + leadingWs;
    const to = Math.max(from, child.to - trailingWs);

    declarations.push({
      property: css.slice(propNode.from, propNode.to).trim().toLowerCase(),
      value: { from, to, text: css.slice(from, to) },
    });
  }

  return {
    selector,
    blockFrom: blockNode.from,
    blockTo: blockNode.to,
    declarations,
  };
}

function collectMediaFeatures(mediaNode: SyntaxNode, css: string): ParsedMediaFeature[] {
  const features: ParsedMediaFeature[] = [];
  const blockNode = mediaNode.getChild('Block');
  const preludeLimit = blockNode ? blockNode.from : mediaNode.to;
  const cursor = mediaNode.cursor();

  do {
    if (cursor.from >= preludeLimit) break;
    if (cursor.name === 'FeatureQuery') {
      const featureNameNode = cursor.node.getChild('FeatureName');
      const valueNode = cursor.node.getChild('NumberLiteral');
      if (featureNameNode && valueNode) {
        features.push({
          featureName: css.slice(featureNameNode.from, featureNameNode.to).trim().toLowerCase(),
          value: {
            from: valueNode.from,
            to: valueNode.to,
            text: css.slice(valueNode.from, valueNode.to),
          },
        });
      }
    }
  } while (cursor.next());

  return features;
}

function inspectTopLevelCss(css: string): {
  rules: ParsedRule[];
  mediaFeatures: ParsedMediaFeature[];
} {
  const tree = cssLanguage.parser.parse(css);
  const rules: ParsedRule[] = [];
  const mediaFeatures: ParsedMediaFeature[] = [];

  for (let node = tree.topNode.firstChild; node; node = node.nextSibling) {
    if (node.name === 'RuleSet') {
      const parsed = parseRuleNode(node, css);
      if (parsed) rules.push(parsed);
    } else if (node.name === 'MediaStatement') {
      mediaFeatures.push(...collectMediaFeatures(node, css));
    }
  }

  return { rules, mediaFeatures };
}

function parsePx(text: string): number | null {
  const match = text.match(PX_TOKEN_RE);
  return match ? Math.round(Number(match[1])) : null;
}

function matchCardMinWidth(
  decl: ParsedDeclaration,
): { px: number; replace: (nextPx: number) => string } | null {
  if (decl.property === 'flex') {
    const px = parsePx(decl.value.text);
    if (px === null) return null;
    return {
      px,
      replace: (nextPx) => decl.value.text.replace(PX_TOKEN_RE, `${nextPx}px`),
    };
  }
  if (decl.property === 'grid-template-columns') {
    const match = decl.value.text.match(MINMAX_PX_RE);
    if (!match) return null;
    return {
      px: Math.round(Number(match[2])),
      replace: (nextPx) => decl.value.text.replace(MINMAX_PX_RE, `$1${nextPx}px`),
    };
  }
  return null;
}

function findPrimaryLayoutRule(rules: ParsedRule[]): ParsedRule | undefined {
  return (
    rules.find((r) => PRIMARY_LAYOUT_SELECTORS.has(r.selector)) ??
    rules.find((r) =>
      r.declarations.some(
        (d) =>
          d.property === 'display' &&
          (d.value.text.trim() === 'flex' || d.value.text.trim() === 'grid'),
      ),
    ) ??
    rules[0]
  );
}

function orderedRulesWithPrimaryFirst(rules: ParsedRule[]): ParsedRule[] {
  const primary = findPrimaryLayoutRule(rules);
  if (!primary) return rules;
  return [primary, ...rules.filter((r) => r !== primary)];
}

export function parseVisualControls(
  css: string,
  fallback: VisualControlsState,
): { controls: VisualControlsState; diagnostics: CssDiagnostic[] } {
  const diagnostics = findCssSyntaxDiagnostics(css);
  if (diagnostics.length > 0) {
    return { controls: fallback, diagnostics };
  }

  const { rules, mediaFeatures } = inspectTopLevelCss(css);
  const prioritized = orderedRulesWithPrimaryFirst(rules);
  const next: VisualControlsState = { ...fallback };

  let foundGap = false;
  let foundDirection = false;
  let foundWrap = false;
  let foundMinWidth = false;

  for (const rule of prioritized) {
    for (const decl of rule.declarations) {
      if (!foundGap && decl.property === 'gap') {
        const px = parsePx(decl.value.text);
        if (px !== null) {
          next.gap = px;
          foundGap = true;
        }
      } else if (!foundDirection && decl.property === 'flex-direction') {
        const val = decl.value.text.trim().toLowerCase();
        if (val === 'row' || val === 'column') {
          next.flexDirection = val;
          foundDirection = true;
        }
      } else if (!foundWrap && decl.property === 'flex-wrap') {
        const val = decl.value.text.trim().toLowerCase();
        if (val === 'wrap' || val === 'nowrap') {
          next.wrap = val === 'wrap';
          foundWrap = true;
        }
      } else if (!foundMinWidth) {
        const matched = matchCardMinWidth(decl);
        if (matched) {
          next.cardMinWidth = matched.px;
          foundMinWidth = true;
        }
      }
    }
  }

  const minWidthFeature = mediaFeatures.find((f) => f.featureName === 'min-width');
  if (minWidthFeature) {
    const px = parsePx(minWidthFeature.value.text);
    if (px !== null) {
      next.breakpoint = px;
    }
  }

  return { controls: next, diagnostics: [] };
}

function findDeclaration(
  orderedRules: ParsedRule[],
  property: string,
): ParsedDeclaration | undefined {
  for (const rule of orderedRules) {
    const found = rule.declarations.find((d) => d.property === property);
    if (found) return found;
  }
  return undefined;
}

function createInsertInRuleEdit(
  rule: ParsedRule,
  css: string,
  property: string,
  value: string,
): TextEdit {
  const closeBraceIndex = rule.blockTo - 1;
  const beforeClose = css.slice(rule.blockFrom, closeBraceIndex);
  const hasNewline = beforeClose.includes('\n');
  const needsNewline = hasNewline && !beforeClose.endsWith('\n');
  const indent = hasNewline ? '  ' : ' ';
  const prefix = needsNewline ? '\n' : '';
  const suffix = hasNewline ? '\n' : ' ';
  return {
    from: closeBraceIndex,
    to: closeBraceIndex,
    insert: `${prefix}${indent}${property}: ${value};${suffix}`,
  };
}

function createPatchOrInsertEdit(
  orderedRules: ParsedRule[],
  primaryRule: ParsedRule | undefined,
  css: string,
  property: string,
  value: string,
): TextEdit | null {
  const existing = findDeclaration(orderedRules, property);
  if (existing) {
    return { from: existing.value.from, to: existing.value.to, insert: value };
  }
  if (primaryRule) {
    return createInsertInRuleEdit(primaryRule, css, property, value);
  }
  return null;
}

export function applyControlPatchToCss(
  css: string,
  patch: Partial<VisualControlsState>,
): string {
  if (findCssSyntaxDiagnostics(css).length > 0) {
    return css;
  }

  const { rules, mediaFeatures } = inspectTopLevelCss(css);
  const primaryRule = findPrimaryLayoutRule(rules);
  const orderedRules = orderedRulesWithPrimaryFirst(rules);
  const edits: TextEdit[] = [];

  const queueDeclaration = (property: string, value: string) => {
    const edit = createPatchOrInsertEdit(orderedRules, primaryRule, css, property, value);
    if (edit) edits.push(edit);
  };

  if (patch.gap !== undefined) {
    queueDeclaration('gap', `${patch.gap}px`);
  }
  if (patch.flexDirection !== undefined) {
    queueDeclaration('flex-direction', patch.flexDirection);
  }
  if (patch.wrap !== undefined) {
    queueDeclaration('flex-wrap', patch.wrap ? 'wrap' : 'nowrap');
  }

  if (patch.cardMinWidth !== undefined) {
    for (const rule of orderedRules) {
      let matchedEdit: TextEdit | null = null;
      for (const decl of rule.declarations) {
        const matched = matchCardMinWidth(decl);
        if (matched) {
          matchedEdit = {
            from: decl.value.from,
            to: decl.value.to,
            insert: matched.replace(patch.cardMinWidth),
          };
          break;
        }
      }
      if (matchedEdit) {
        edits.push(matchedEdit);
        break;
      }
    }
  }

  if (patch.breakpoint !== undefined) {
    const minWidthFeature = mediaFeatures.find((f) => f.featureName === 'min-width');
    if (minWidthFeature) {
      edits.push({
        from: minWidthFeature.value.from,
        to: minWidthFeature.value.to,
        insert: `${patch.breakpoint}px`,
      });
    } else {
      const sep = css.endsWith('\n') ? '\n' : '\n\n';
      edits.push({
        from: css.length,
        to: css.length,
        insert: `${sep}@media (min-width: ${patch.breakpoint}px) {\n}\n`,
      });
    }
  }

  // Apply edits from end to start so earlier character offsets remain valid.
  edits.sort((a, b) => b.from - a.from || b.to - a.to);
  let result = css;
  for (const edit of edits) {
    result = result.slice(0, edit.from) + edit.insert + result.slice(edit.to);
  }
  return result;
}
