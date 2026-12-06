import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import * as checkRunner from './checks/checkRunner';
import App from './App';

function getStageSrcDoc(): string {
  return screen.getByTitle('Stage').getAttribute('srcdoc') ?? '';
}

describe('viewport-lab workspace shell', () => {
  it('renders the Flexbox Card Row Challenge and its Stage iframe by default', () => {
    render(<App />);

    expect(screen.getByRole('combobox', { name: /module/i })).toHaveValue('flexbox');
    expect(screen.getByRole('button', { name: /flexbox card row/i })).toBeInTheDocument();

    const iframe = screen.getByTitle('Stage');
    expect(iframe).toHaveAttribute('sandbox', 'allow-same-origin');
    const srcdoc = getStageSrcDoc();
    expect(srcdoc).toContain('Pricing Tiers');
    expect(srcdoc).toContain('.card-row');
  });

  it('switches Modules and Challenges within a Module and updates the Stage iframe', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /flexbox card row/i }));
    const challengeSelect = screen.getByRole('combobox', { name: /select challenge/i });
    fireEvent.change(challengeSelect, { target: { value: 'flexbox-split-header' } });

    expect(getStageSrcDoc()).toContain('Responsive Layout Studio');

    const moduleSelect = screen.getByRole('combobox', { name: /module/i });
    fireEvent.change(moduleSelect, { target: { value: 'grid' } });

    expect(screen.getByRole('button', { name: /auto-fit feature grid/i })).toBeInTheDocument();
    const gridSrcDoc = getStageSrcDoc();
    expect(gridSrcDoc).toContain('Intrinsic Grid');
    expect(gridSrcDoc).toContain('grid-template-columns');
  });

  it('renders CodeMirror 6 editor, syncs Visual Controls to CSS in-place, and preserves comments', async () => {
    render(<App />);

    const cmContent = screen.getByRole('textbox', { name: /css editor/i });
    cmContent.textContent =
      '/* keep user comment */\n.card-row { display: flex; flex-wrap: nowrap; gap: 8px; }';
    fireEvent.input(cmContent);

    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('/* keep user comment */');
    });

    const editorContainer = screen.getByTestId('codemirror-css-editor');
    expect(editorContainer.querySelector('.cm-editor')).toBeInTheDocument();

    const gapSlider = screen.getByRole('slider', { name: /^gap$/i });
    fireEvent.change(gapSlider, { target: { value: '24' } });
    expect(gapSlider).toHaveValue('24');
    expect(getStageSrcDoc()).toContain('gap: 24px;');
    expect(getStageSrcDoc()).toContain('/* keep user comment */');
    expect(editorContainer.textContent).toContain('gap: 24px;');

    const wrapToggle = screen.getByRole('button', { name: /flex-wrap/i });
    fireEvent.click(wrapToggle);
    expect(wrapToggle).toHaveTextContent('wrap');
    expect(getStageSrcDoc()).toContain('flex-wrap: wrap;');
  });

  it('updates Visual Controls from valid CSS edits, recovers from malformed CSS, escapes </style>, and resets', async () => {
    render(<App />);

    const cmContent = screen.getByRole('textbox', { name: /css editor/i });
    cmContent.textContent =
      '/* </style><script>bad</script> */\n.card-row { display: flex; gap: 32px; flex-wrap: wrap; }';
    fireEvent.input(cmContent);

    await waitFor(() => {
      expect(screen.getByRole('slider', { name: /^gap$/i })).toHaveValue('32');
    });
    expect(getStageSrcDoc()).toContain('gap: 32px;');
    expect(getStageSrcDoc()).not.toContain('</style><script>');

    // Enter incomplete CSS: raw text and previous valid controls remain intact, diagnostic appears
    cmContent.textContent = '.card-row { gap: ';
    fireEvent.input(cmContent);

    await waitFor(() => {
      expect(screen.getByRole('status')).toHaveTextContent(/syntax/i);
    });
    expect(screen.getByRole('slider', { name: /^gap$/i })).toHaveValue('32');
    expect(cmContent.textContent).toContain('.card-row { gap: ');

    // Recover to valid CSS: diagnostic clears and controls resume syncing
    cmContent.textContent = '.card-row { gap: 20px; }';
    fireEvent.input(cmContent);

    await waitFor(() => {
      expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
    expect(screen.getByRole('slider', { name: /^gap$/i })).toHaveValue('20');

    // Reset CSS restores starter CSS without echo re-writing draft
    fireEvent.click(screen.getByRole('button', { name: /reset css/i }));
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('flex-wrap: nowrap;');
    });
    expect(screen.getByRole('slider', { name: /^gap$/i })).toHaveValue('8');
  });

  it('switches Mobile, Tablet, and Desktop Breakpoint presets and updates Stage size and readout', () => {
    render(<App />);

    const mobileBtn = screen.getByRole('button', { name: /mobile/i });
    const tabletBtn = screen.getByRole('button', { name: /tablet/i });
    const desktopBtn = screen.getByRole('button', { name: /desktop/i });

    expect(tabletBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('768 × 540 px')).toBeInTheDocument();

    fireEvent.click(mobileBtn);
    expect(mobileBtn).toHaveAttribute('aria-pressed', 'true');
    expect(tabletBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('375 × 560 px')).toBeInTheDocument();
    expect(screen.getByTestId('stage-viewport')).toHaveStyle({ width: '375px', height: '560px' });

    fireEvent.click(desktopBtn);
    expect(desktopBtn).toHaveAttribute('aria-pressed', 'true');
    expect(mobileBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('1280 × 560 px')).toBeInTheDocument();
    expect(screen.getByTestId('stage-viewport')).toHaveStyle({ width: '1280px', height: '560px' });
  });

  it('resizes width, height, and corner via drag handles with clamping and iframe pointer-events isolation', () => {
    render(<App />);

    const iframe = screen.getByTitle('Stage');
    const widthHandle = screen.getByRole('button', { name: 'Resize Stage width' });
    const heightHandle = screen.getByRole('button', { name: 'Resize Stage height' });
    const cornerHandle = screen.getByRole('button', { name: 'Resize Stage width and height' });

    // Drag width handle +52px (768 -> 820), verifying pointer-events-none during drag
    fireEvent.pointerDown(widthHandle, { clientX: 500, clientY: 300 });
    expect(iframe).toHaveClass('pointer-events-none');
    fireEvent.pointerMove(window, { clientX: 552, clientY: 340 });
    expect(screen.getByText('820 × 540 px')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /tablet/i })).toHaveAttribute('aria-pressed', 'false');
    fireEvent.pointerUp(window);
    expect(iframe).not.toHaveClass('pointer-events-none');

    // Drag height handle below min bound (540 - 500 -> clamped to 260)
    fireEvent.pointerDown(heightHandle, { clientX: 400, clientY: 600 });
    fireEvent.pointerMove(window, { clientX: 450, clientY: 100 });
    expect(screen.getByText('820 × 260 px')).toBeInTheDocument();
    fireEvent.pointerUp(window);

    // Drag corner handle above max bounds (820 + 900 -> 1440, 260 + 800 -> 900)
    fireEvent.pointerDown(cornerHandle, { clientX: 100, clientY: 100 });
    fireEvent.pointerMove(window, { clientX: 1000, clientY: 900 });
    expect(screen.getByText('1440 × 900 px')).toBeInTheDocument();
    fireEvent.pointerUp(window);
  });

  it('re-highlights a Breakpoint preset when custom drag lands on an exact preset width', () => {
    render(<App />);

    const widthHandle = screen.getByRole('button', { name: 'Resize Stage width' });
    // Start at 768px, drag -393px -> 375px (Mobile preset width)
    fireEvent.pointerDown(widthHandle, { clientX: 600, clientY: 200 });
    fireEvent.pointerMove(window, { clientX: 207, clientY: 200 });
    fireEvent.pointerUp(window);

    expect(screen.getByText('375 × 540 px')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /mobile/i })).toHaveAttribute('aria-pressed', 'true');
  });

  it('tracks cursor 1:1 when dragging width on a horizontally centered Stage', () => {
    render(<App />);

    const mainEl = screen.getByRole('main');
    Object.defineProperty(mainEl, 'clientWidth', { value: 1400, configurable: true });

    const widthHandle = screen.getByRole('button', { name: 'Resize Stage width' });
    fireEvent.pointerDown(widthHandle, { clientX: 600, clientY: 200 });
    fireEvent.pointerMove(window, { clientX: 650, clientY: 200 });
    fireEvent.pointerUp(window);

    // Centered mx-auto expands symmetrically, so +50px cursor move adds +100px total width.
    expect(screen.getByText('868 × 540 px')).toBeInTheDocument();
  });

  it('runs Check Solution off-screen without changing Stage size or leaking iframes, and shows per-Check feedback', async () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /mobile/i }));
    expect(screen.getByText('375 × 560 px')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /check solution/i }));

    await waitFor(() => {
      expect(screen.getByTestId('checks-panel')).toBeInTheDocument();
    });

    // Visible Stage dimensions stay at 375 × 560 px and no hidden measurement iframe leaks.
    expect(screen.getByText('375 × 560 px')).toBeInTheDocument();
    expect(document.querySelectorAll('iframe')).toHaveLength(1);
    const checkItems = screen.getAllByTestId(/^check-result-/);
    expect(checkItems).toHaveLength(3);
    expect(screen.getByTestId('checks-panel')).toHaveTextContent('Breakpoint: 375px');
    expect(screen.getByTestId('checks-panel')).toHaveTextContent('Breakpoint: 1280px');
  });

  it('toggles Target Preview in the visible Stage without overwriting the learner CSS draft', async () => {
    render(<App />);

    const editor = screen.getByTestId('codemirror-css-editor');
    const gapSlider = screen.getByRole('slider', { name: /^gap$/i });
    fireEvent.change(gapSlider, { target: { value: '28' } });
    expect(getStageSrcDoc()).toContain('gap: 28px;');

    const targetToggle = screen.getByRole('button', { name: /target preview/i });
    fireEvent.click(targetToggle);
    expect(targetToggle).toHaveAttribute('aria-pressed', 'true');
    expect(getStageSrcDoc()).toContain('flex-wrap: wrap;');
    expect(getStageSrcDoc()).toContain('gap: 16px;');
    // Learner draft inside the editor remains untouched.
    expect(editor.textContent).toContain('gap: 28px;');

    fireEvent.click(targetToggle);
    expect(targetToggle).toHaveAttribute('aria-pressed', 'false');
    expect(getStageSrcDoc()).toContain('gap: 28px;');
  });

  it('toggles Stage Overlay guides cleanly and keeps off-screen Check documents overlay-free', async () => {
    render(<App />);

    const overlayBtn = screen.getByRole('button', { name: /overlay/i });
    expect(overlayBtn).toHaveAttribute('aria-pressed', 'false');
    expect(getStageSrcDoc()).not.toContain('data-viewport-overlay');

    fireEvent.click(overlayBtn);
    expect(overlayBtn).toHaveAttribute('aria-pressed', 'true');
    expect(getStageSrcDoc()).toContain('data-viewport-overlay="true"');

    // Running Check Solution while Overlay is active must never leak overlay markup into measurement iframes.
    const origCreateElement = document.createElement.bind(document);
    let capturedMeasurementHtml = '';
    const createSpy = vi
      .spyOn(document, 'createElement')
      .mockImplementation((tagName: string, options?: ElementCreationOptions) => {
        const el = origCreateElement(tagName, options);
        if (tagName.toLowerCase() === 'iframe') {
          const iframe = el as HTMLIFrameElement;
          const origWriteDesc = Object.getOwnPropertyDescriptor(Document.prototype, 'write');
          Object.defineProperty(iframe, 'contentDocument', {
            configurable: true,
            get() {
              const doc = document.implementation.createHTMLDocument('offscreen');
              doc.write = (html: string) => {
                capturedMeasurementHtml = html;
                origWriteDesc?.value?.call(doc, html);
              };
              return doc;
            },
          });
          Object.defineProperty(iframe, 'contentWindow', {
            configurable: true,
            get: () => window,
          });
        }
        return el;
      });

    fireEvent.click(screen.getByRole('button', { name: /check solution/i }));
    await waitFor(() => {
      expect(screen.getByTestId('checks-panel')).toBeInTheDocument();
    });
    createSpy.mockRestore();

    expect(capturedMeasurementHtml).not.toBe('');
    expect(capturedMeasurementHtml).not.toContain('data-viewport-overlay');
    expect(capturedMeasurementHtml).not.toContain('viewport-lab-overlay-root');

    fireEvent.click(overlayBtn);
    expect(overlayBtn).toHaveAttribute('aria-pressed', 'false');
    expect(getStageSrcDoc()).not.toContain('data-viewport-overlay');
  });

  it('switches to Sandbox mode, hides Challenge-only controls, and edits HTML/CSS live while keeping Stage size and Overlay', async () => {
    render(<App />);

    // Set Stage to Mobile 375px and enable Overlay before entering Sandbox
    fireEvent.click(screen.getByRole('button', { name: /mobile/i }));
    fireEvent.click(screen.getByRole('button', { name: /overlay/i }));
    expect(screen.getByText('375 × 560 px')).toBeInTheDocument();

    const sandboxBtn = screen.getByRole('button', { name: /^sandbox$/i });
    fireEvent.click(sandboxBtn);

    expect(sandboxBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.queryByRole('button', { name: /check solution/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /target preview/i })).not.toBeInTheDocument();
    expect(screen.getByRole('combobox', { name: /select scaffold/i })).toBeInTheDocument();

    // Stage dimensions and Overlay remain preserved
    expect(screen.getByText('375 × 560 px')).toBeInTheDocument();
    expect(getStageSrcDoc()).toContain('data-viewport-overlay="true"');

    // Edit CSS in Sandbox
    const cssEditor = screen.getByRole('textbox', { name: /css editor/i });
    cssEditor.textContent = '.sandbox-box { gap: 40px; }';
    fireEvent.input(cssEditor);
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('.sandbox-box { gap: 40px; }');
    });

    // Switch to HTML tab and edit HTML in Sandbox
    fireEvent.click(screen.getByRole('tab', { name: /html/i }));
    const htmlEditor = screen.getByRole('textbox', { name: /html editor/i });
    htmlEditor.textContent = '<section class="custom-sandbox">Hello Sandbox</section>';
    fireEvent.input(htmlEditor);
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('Hello Sandbox');
    });
  });

  it('switches among the 5 Module Scaffolds, resets Sandbox HTML/CSS, and preserves Challenge state', async () => {
    render(<App />);

    // Customize Challenge CSS first
    fireEvent.change(screen.getByRole('slider', { name: /^gap$/i }), { target: { value: '30' } });
    expect(getStageSrcDoc()).toContain('gap: 30px;');

    // Enter Sandbox and switch through Module Scaffolds
    fireEvent.click(screen.getByRole('button', { name: /^sandbox$/i }));
    const scaffoldSelect = screen.getByRole('combobox', { name: /select scaffold/i });
    expect(scaffoldSelect.querySelectorAll('option')).toHaveLength(5);

    fireEvent.change(scaffoldSelect, { target: { value: 'container-queries' } });
    expect(getStageSrcDoc()).toContain('Container-Aware Card');

    // Modify both HTML and CSS, then click Reset
    fireEvent.click(screen.getByRole('tab', { name: /html/i }));
    const htmlEditor = screen.getByRole('textbox', { name: /html editor/i });
    htmlEditor.textContent = '<div>Temporary Edit</div>';
    fireEvent.input(htmlEditor);
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('Temporary Edit');
    });

    fireEvent.click(screen.getByRole('tab', { name: /css/i }));
    const cssEditor = screen.getByRole('textbox', { name: /css editor/i });
    cssEditor.textContent = '.temp { color: red; }';
    fireEvent.input(cssEditor);
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('.temp { color: red; }');
    });

    fireEvent.click(screen.getByRole('button', { name: /^reset$/i }));
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('Container-Aware Card');
    });
    expect(getStageSrcDoc()).toContain('container-type: inline-size');
    expect(getStageSrcDoc()).not.toContain('Temporary Edit');

    // Switch back to Challenge mode: Challenge Module, Challenge selection, and CSS draft all stay in sync
    fireEvent.click(screen.getByRole('button', { name: /^challenge$/i }));
    expect(screen.getByRole('combobox', { name: /select module/i })).toHaveValue('flexbox');
    expect(screen.getByRole('button', { name: /flexbox card row/i })).toBeInTheDocument();
    expect(getStageSrcDoc()).toContain('gap: 30px;');
    expect(screen.getByRole('button', { name: /check solution/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: /html/i }));
    const readOnlyHtml = screen.getByRole('textbox', { name: /html editor/i });
    expect(readOnlyHtml).toHaveAttribute('aria-readonly', 'true');
  });

  it('exposes 3 progressive Challenges in HUD navigation across all 5 Modules (15 total)', () => {
    render(<App />);

    const moduleSelect = screen.getByRole('combobox', { name: /select module/i });

    // Flexbox has 3 Challenges
    fireEvent.click(screen.getByRole('button', { name: /flexbox card row/i }));
    expect(
      screen.getByRole('combobox', { name: /select challenge/i }).querySelectorAll('option'),
    ).toHaveLength(3);

    for (const modId of ['grid', 'media-queries', 'container-queries', 'fluid-units']) {
      fireEvent.change(moduleSelect, { target: { value: modId } });
      expect(
        screen.getByRole('combobox', { name: /select challenge/i }).querySelectorAll('option'),
      ).toHaveLength(3);
    }
  });

  it('persists solved Challenges, drafts, mode, Overlay, and Stage size across workspace remounts and supports Challenge reset', async () => {
    const checkSpy = vi.spyOn(checkRunner, 'runChallengeChecks').mockResolvedValue([
      { checkId: 'flexbox-wrap-mobile', label: 'Wrap', breakpoint: 375, passed: true },
      { checkId: 'flexbox-gap-tablet', label: 'Gap', breakpoint: 768, passed: true },
      { checkId: 'flexbox-columns-desktop', label: 'Cols', breakpoint: 1280, passed: true },
    ]);

    const firstMount = render(<App />);

    // Customize Stage, Overlay, and Challenge CSS, then pass Check Solution
    fireEvent.click(screen.getByRole('button', { name: /desktop/i }));
    fireEvent.click(screen.getByRole('button', { name: /overlay/i }));
    fireEvent.change(screen.getByRole('slider', { name: /^gap$/i }), { target: { value: '24' } });

    fireEvent.click(screen.getByRole('button', { name: /check solution/i }));
    await waitFor(() => {
      expect(screen.getByTestId('solved-count')).toHaveTextContent('1/15 solved');
    });
    expect(screen.getByTestId('challenge-solved-badge')).toHaveTextContent(/solved/i);
    expect(
      (screen.getByRole('combobox', { name: /select challenge/i }) as HTMLSelectElement)
        .selectedOptions[0].textContent,
    ).toContain('✓');

    checkSpy.mockRestore();

    // Unmount and remount to simulate page reload
    firstMount.unmount();
    const secondMount = render(<App />);

    expect(screen.getByText('1280 × 560 px')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /overlay/i })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByTestId('solved-count')).toHaveTextContent('1/15 solved');
    expect(getStageSrcDoc()).toContain('gap: 24px;');

    // Resetting Challenge restores starterCss in Stage & storage while keeping solved status across reload
    fireEvent.click(screen.getByRole('button', { name: /reset css/i }));
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('gap: 8px;');
    });
    secondMount.unmount();
    const thirdMount = render(<App />);
    expect(getStageSrcDoc()).toContain('gap: 8px;');
    expect(screen.getByTestId('solved-count')).toHaveTextContent('1/15 solved');

    // Switch to Sandbox, edit HTML/CSS on a chosen Scaffold, remount to verify persistence, then Reset
    fireEvent.click(screen.getByRole('button', { name: /^sandbox$/i }));
    fireEvent.change(screen.getByRole('combobox', { name: /select scaffold/i }), {
      target: { value: 'container-queries' },
    });
    fireEvent.click(screen.getByRole('tab', { name: /html/i }));
    const htmlEditor = screen.getByRole('textbox', { name: /html editor/i });
    htmlEditor.textContent = '<div class="persisted-sandbox">Saved Sandbox</div>';
    fireEvent.input(htmlEditor);
    await waitFor(() => {
      expect(getStageSrcDoc()).toContain('Saved Sandbox');
    });

    thirdMount.unmount();
    const fourthMount = render(<App />);
    expect(screen.getByRole('button', { name: /^sandbox$/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('combobox', { name: /select scaffold/i })).toHaveValue(
      'container-queries',
    );
    expect(getStageSrcDoc()).toContain('Saved Sandbox');

    fireEvent.click(screen.getByRole('button', { name: /^reset$/i }));
    fourthMount.unmount();
    render(<App />);
    expect(getStageSrcDoc()).not.toContain('Saved Sandbox');
    expect(getStageSrcDoc()).toContain('Container-Aware Card');
  });
});
