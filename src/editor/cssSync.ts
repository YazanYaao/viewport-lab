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

interface ParsedDeclaration {
  property: string;
  valueFrom: number;
  valueTo: number;
  valueText: string;
}

interface ParsedRule {
  selector: string;
  blockFrom: number;
  blockTo: number;
  declarations: ParsedDeclaration[];
}

interface ParsedMediaFeature {
  featureName: string;
  valueFrom: number;
  valueTo: number;
  valueText: string;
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
    const valueFrom = colonNode.to + leadingWs;
    const valueTo = Math.max(valueFrom, child.to - trailingWs);

    declarations.push({
      property: css.slice(propNode.from, propNode.to).trim().toLowerCase(),
      valueFrom,
      valueTo,
      valueText: css.slice(valueFrom, valueTo),
    });
  }

  return {
    selector,
    blockFrom: blockNode.from,
    blockTo: blockNode.to,
    declarations,
  };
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
      const queryNode = node.getChild('FeatureQuery');
      if (!queryNode) continue;
      const featureNameNode = queryNode.getChild('FeatureName');
      const valueNode = queryNode.getChild('NumberLiteral');
      if (featureNameNode && valueNode) {
        mediaFeatures.push({
          featureName: css.slice(featureNameNode.from, featureNameNode.to).trim().toLowerCase(),
          valueFrom: valueNode.from,
          valueTo: valueNode.to,
          valueText: css.slice(valueNode.from, valueNode.to),
        });
      }
    }
  }

  return { rules, mediaFeatures };
}

function parsePx(text: string): number | null {
  const match = text.match(/(\d+(?:\.\d+)?)px/i);
  return match ? Math.round(Number(match[1])) : null;
}

function extractCardMinWidth(decl: ParsedDeclaration): number | null {
  if (decl.property === 'flex') {
    const px = parsePx(decl.valueText);
    if (px !== null) return px;
  }
  if (decl.property === 'grid-template-columns') {
    const minmaxMatch = decl.valueText.match(/minmax\(\s*(\d+(?:\.\d+)?)px/i);
    if (minmaxMatch) return Math.round(Number(minmaxMatch[1]));
  }
  return null;
}

export function parseVisualControls(
  css: string,
  fallback: VisualControlsState,
): { controls: VisualControlsState; hasErrors: boolean } {
  const diagnostics = findCssSyntaxDiagnostics(css);
  if (diagnostics.length > 0) {
    return { controls: fallback, hasErrors: true };
  }

  const { rules, mediaFeatures } = inspectTopLevelCss(css);
  const next: VisualControlsState = { ...fallback };

  let foundGap = false;
  let foundDirection = false;
  let foundWrap = false;
  let foundMinWidth = false;

  for (const rule of rules) {
    for (const decl of rule.declarations) {
      if (!foundGap && decl.property === 'gap') {
        const px = parsePx(decl.valueText);
        if (px !== null) {
          next.gap = px;
          foundGap = true;
        }
      } else if (!foundDirection && decl.property === 'flex-direction') {
        const val = decl.valueText.trim().toLowerCase();
        if (val === 'row' || val === 'column') {
          next.flexDirection = val;
          foundDirection = true;
        }
      } else if (!foundWrap && decl.property === 'flex-wrap') {
        const val = decl.valueText.trim().toLowerCase();
        if (val === 'wrap' || val === 'nowrap') {
          next.wrap = val === 'wrap';
          foundWrap = true;
        }
      } else if (!foundMinWidth) {
        const minW = extractCardMinWidth(decl);
        if (minW !== null) {
          next.cardMinWidth = minW;
          foundMinWidth = true;
        }
      }
    }
  }

  const minWidthFeature = mediaFeatures.find((f) => f.featureName === 'min-width');
  if (minWidthFeature) {
    const px = parsePx(minWidthFeature.valueText);
    if (px !== null) {
      next.breakpoint = px;
    }
  }

  return { controls: next, hasErrors: false };
}

function findPrimaryLayoutRule(rules: ParsedRule[]): ParsedRule | undefined {
  return (
    rules.find((r) => PRIMARY_LAYOUT_SELECTORS.has(r.selector)) ??
    rules.find((r) =>
      r.declarations.some(
        (d) =>
          d.property === 'display' &&
          (d.valueText.trim() === 'flex' || d.valueText.trim() === 'grid'),
      ),
    ) ??
    rules[0]
  );
}

function findDeclaration(rules: ParsedRule[], property: string): ParsedDeclaration | undefined {
  for (const rule of rules) {
    const found = rule.declarations.find((d) => d.property === property);
    if (found) return found;
  }
  return undefined;
}

function createInsertInRuleEdit(rule: ParsedRule, css: string, property: string, value: string): TextEdit {
  const closeBraceIndex = rule.blockTo - 1;
  const beforeClose = css.slice(rule.blockFrom, closeBraceIndex);
  const needsNewline = !beforeClose.endsWith('\n') && beforeClose.includes('\n');
  const indent = beforeClose.includes('\n') ? '  ' : ' ';
  const prefix = needsNewline ? '\n' : '';
  const suffix = beforeClose.includes('\n') ? '\n' : ' ';
  return {
    from: closeBraceIndex,
    to: closeBraceIndex,
    insert: `${prefix}${indent}${property}: ${value};${suffix}`,
  };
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
  const edits: TextEdit[] = [];

  if (patch.gap !== undefined) {
    const decl = findDeclaration(rules, 'gap');
    if (decl) {
      edits.push({ from: decl.valueFrom, to: decl.valueTo, insert: `${patch.gap}px` });
    } else if (primaryRule) {
      edits.push(createInsertInRuleEdit(primaryRule, css, 'gap', `${patch.gap}px`));
    }
  }

  if (patch.flexDirection !== undefined) {
    const decl = findDeclaration(rules, 'flex-direction');
    if (decl) {
      edits.push({ from: decl.valueFrom, to: decl.valueTo, insert: patch.flexDirection });
    } else if (primaryRule) {
      edits.push(createInsertInRuleEdit(primaryRule, css, 'flex-direction', patch.flexDirection));
    }
  }

  if (patch.wrap !== undefined) {
    const wrapValue = patch.wrap ? 'wrap' : 'nowrap';
    const decl = findDeclaration(rules, 'flex-wrap');
    if (decl) {
      edits.push({ from: decl.valueFrom, to: decl.valueTo, insert: wrapValue });
    } else if (primaryRule) {
      edits.push(createInsertInRuleEdit(primaryRule, css, 'flex-wrap', wrapValue));
    }
  }

  if (patch.cardMinWidth !== undefined) {
    for (const rule of rules) {
      const flexDecl = rule.declarations.find(
        (d) => d.property === 'flex' && /\d+(?:\.\d+)?px/i.test(d.valueText),
      );
      if (flexDecl) {
        const replaced = flexDecl.valueText.replace(/\d+(?:\.\d+)?px/i, `${patch.cardMinWidth}px`);
        edits.push({ from: flexDecl.valueFrom, to: flexDecl.valueTo, insert: replaced });
        break;
      }
      const gridDecl = rule.declarations.find(
        (d) => d.property === 'grid-template-columns' && /minmax\(\s*\d+(?:\.\d+)?px/i.test(d.valueText),
      );
      if (gridDecl) {
        const replaced = gridDecl.valueText.replace(
          /(minmax\(\s*)\d+(?:\.\d+)?px/i,
          `$1${patch.cardMinWidth}px`,
        );
        edits.push({ from: gridDecl.valueFrom, to: gridDecl.valueTo, insert: replaced });
        break;
      }
    }
  }

  if (patch.breakpoint !== undefined) {
    const minWidthFeature = mediaFeatures.find((f) => f.featureName === 'min-width');
    if (minWidthFeature) {
      edits.push({
        from: minWidthFeature.valueFrom,
        to: minWidthFeature.valueTo,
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
