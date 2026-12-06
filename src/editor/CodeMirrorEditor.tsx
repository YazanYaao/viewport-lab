import { useEffect, useRef } from 'react';
import { defaultKeymap, history, historyKeymap, indentWithTab } from '@codemirror/commands';
import { css as cssLang } from '@codemirror/lang-css';
import { html as htmlLang } from '@codemirror/lang-html';
import { defaultHighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { linter, type Diagnostic } from '@codemirror/lint';
import { Annotation, EditorState } from '@codemirror/state';
import { EditorView, keymap } from '@codemirror/view';
import { findCssSyntaxDiagnostics } from './cssSync';

interface CodeMirrorEditorProps {
  language: 'css' | 'html';
  value: string;
  onChange: (nextValue: string) => void;
  readOnly?: boolean;
  ariaLabel: string;
  testId: string;
  diagnosticMessage?: string;
}

const externalSyncAnnotation = Annotation.define<boolean>();

const darkEditorTheme = EditorView.theme(
  {
    '&': {
      height: '100%',
      backgroundColor: '#020617',
      color: '#e2e8f0',
      fontSize: '12px',
      fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
    },
    '.cm-scroller': {
      overflow: 'auto',
      lineHeight: '1.55',
    },
    '.cm-content': {
      padding: '10px 12px',
      caretColor: '#38bdf8',
    },
    '&.cm-focused': {
      outline: 'none',
    },
    '.cm-cursor': {
      borderLeftColor: '#38bdf8',
    },
    '.cm-selectionBackground, ::selection': {
      backgroundColor: 'rgba(56, 189, 248, 0.25)',
    },
  },
  { dark: true },
);

const cssSyntaxLinter = linter((view) => {
  return findCssSyntaxDiagnostics(view.state.doc.toString()).map(
    (d): Diagnostic => ({
      from: d.from,
      to: d.to,
      severity: 'error',
      message: d.message,
    }),
  );
});

function computeMinimalDiff(
  current: string,
  next: string,
): { from: number; to: number; insert: string } {
  let prefix = 0;
  const minLen = Math.min(current.length, next.length);
  while (prefix < minLen && current[prefix] === next[prefix]) {
    prefix++;
  }

  let currentEnd = current.length;
  let nextEnd = next.length;
  while (
    currentEnd > prefix &&
    nextEnd > prefix &&
    current[currentEnd - 1] === next[nextEnd - 1]
  ) {
    currentEnd--;
    nextEnd--;
  }

  return {
    from: prefix,
    to: currentEnd,
    insert: next.slice(prefix, nextEnd),
  };
}

export function CodeMirrorEditor({
  language,
  value,
  onChange,
  readOnly = false,
  ariaLabel,
  testId,
  diagnosticMessage,
}: CodeMirrorEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const parent = hostRef.current;
    if (!parent) return;

    const extensions = [
      history(),
      keymap.of([...defaultKeymap, ...historyKeymap, indentWithTab]),
      language === 'css' ? cssLang() : htmlLang(),
      syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
      darkEditorTheme,
      EditorView.lineWrapping,
      EditorState.readOnly.of(readOnly),
      EditorView.editable.of(!readOnly),
      EditorView.contentAttributes.of({
        role: 'textbox',
        'aria-label': ariaLabel,
        'aria-readonly': readOnly ? 'true' : 'false',
      }),
      EditorView.updateListener.of((update) => {
        if (!update.docChanged || readOnly) return;
        const isExternal = update.transactions.some((tr) => tr.annotation(externalSyncAnnotation));
        if (!isExternal) {
          onChangeRef.current(update.state.doc.toString());
        }
      }),
    ];

    if (language === 'css') {
      extensions.push(cssSyntaxLinter);
    }

    const state = EditorState.create({ doc: value, extensions });
    const view = new EditorView({ state, parent });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, [language, readOnly, ariaLabel]);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: computeMinimalDiff(currentDoc, value),
        annotations: externalSyncAnnotation.of(true),
      });
    }
  }, [value]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
      <div
        ref={hostRef}
        data-testid={testId}
        className={`min-h-0 flex-1 overflow-hidden ${readOnly ? 'opacity-80' : ''}`}
      />
      {diagnosticMessage && (
        <div
          role="status"
          className="border-t border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-[11px] text-amber-300"
        >
          {diagnosticMessage}
        </div>
      )}
    </div>
  );
}
