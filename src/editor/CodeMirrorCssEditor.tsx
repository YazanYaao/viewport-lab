import { useEffect, useRef } from 'react';
import { css as cssLang } from '@codemirror/lang-css';
import { defaultHighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { linter, type Diagnostic } from '@codemirror/lint';
import { EditorState } from '@codemirror/state';
import { EditorView } from '@codemirror/view';
import { findCssSyntaxDiagnostics } from './cssSync';

interface CodeMirrorCssEditorProps {
  value: string;
  onChange: (nextValue: string) => void;
  hasSyntaxError: boolean;
  diagnosticMessage?: string;
}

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

export function CodeMirrorCssEditor({
  value,
  onChange,
  hasSyntaxError,
  diagnosticMessage,
}: CodeMirrorCssEditorProps) {
  const hostRef = useRef<HTMLDivElement | null>(null);
  const viewRef = useRef<EditorView | null>(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const parent = hostRef.current;
    if (!parent) return;

    const state = EditorState.create({
      doc: value,
      extensions: [
        cssLang(),
        syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
        darkEditorTheme,
        cssSyntaxLinter,
        EditorView.lineWrapping,
        EditorView.contentAttributes.of({ 'aria-label': 'CSS Editor' }),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            onChangeRef.current(update.state.doc.toString());
          }
        }),
      ],
    });

    const view = new EditorView({ state, parent });
    viewRef.current = view;

    return () => {
      view.destroy();
      viewRef.current = null;
    };
  }, []);

  useEffect(() => {
    const view = viewRef.current;
    if (!view) return;
    const currentDoc = view.state.doc.toString();
    if (currentDoc !== value) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: value },
      });
    }
  }, [value]);

  return (
    <div className="flex h-full min-h-0 flex-col overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
      <div
        ref={hostRef}
        data-testid="codemirror-css-editor"
        className="min-h-0 flex-1 overflow-hidden"
      />
      {hasSyntaxError && (
        <div
          role="status"
          className="border-t border-amber-500/30 bg-amber-500/10 px-3 py-1 font-mono text-[11px] text-amber-300"
        >
          {diagnosticMessage ?? 'CSS syntax issue detected — raw text preserved'}
        </div>
      )}
    </div>
  );
}
