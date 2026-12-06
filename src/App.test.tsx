import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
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

  it('injects edited CSS live into the Stage iframe, escapes </style>, and resets back to starter CSS', () => {
    render(<App />);

    const editor = screen.getByRole('textbox', { name: /css editor/i });
    fireEvent.change(editor, {
      target: { value: '.card-row { gap: 32px; } /* </style><script>bad</script> */' },
    });

    const editedSrcDoc = getStageSrcDoc();
    expect(editedSrcDoc).toContain('.card-row { gap: 32px; }');
    expect(editedSrcDoc).not.toContain('</style><script>');

    fireEvent.click(screen.getByRole('button', { name: /reset css/i }));
    expect(getStageSrcDoc()).toContain('flex-wrap: nowrap;');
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
});
