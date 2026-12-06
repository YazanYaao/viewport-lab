import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import App from './App';

describe('viewport-lab workspace shell', () => {
  it('renders the Flexbox Card Row Challenge and its Stage iframe by default', () => {
    render(<App />);

    expect(screen.getByRole('combobox', { name: /module/i })).toHaveValue('flexbox');
    expect(screen.getByRole('button', { name: /flexbox card row/i })).toBeInTheDocument();

    const iframe = screen.getByTitle('Stage');
    expect(iframe).toHaveAttribute('sandbox', 'allow-same-origin');
    const srcdoc = iframe.getAttribute('srcdoc') ?? '';
    expect(srcdoc).toContain('Pricing Tiers');
    expect(srcdoc).toContain('.card-row');
  });

  it('switches Modules and updates the active Challenge and Stage iframe', () => {
    render(<App />);

    const moduleSelect = screen.getByRole('combobox', { name: /module/i });
    fireEvent.change(moduleSelect, { target: { value: 'grid' } });

    expect(screen.getByRole('button', { name: /auto-fit feature grid/i })).toBeInTheDocument();
    const srcdoc = screen.getByTitle('Stage').getAttribute('srcdoc') ?? '';
    expect(srcdoc).toContain('Intrinsic Grid');
    expect(srcdoc).toContain('grid-template-columns');
  });

  it('injects edited CSS live into the Stage iframe and resets back to starter CSS', () => {
    render(<App />);

    const editor = screen.getByRole('textbox', { name: /css editor/i });
    fireEvent.change(editor, { target: { value: '.card-row { gap: 32px; }' } });

    expect(screen.getByTitle('Stage').getAttribute('srcdoc')).toContain('.card-row { gap: 32px; }');

    fireEvent.click(screen.getByRole('button', { name: /reset css/i }));
    expect(screen.getByTitle('Stage').getAttribute('srcdoc')).toContain('flex-wrap: nowrap;');
  });
});
