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
});
