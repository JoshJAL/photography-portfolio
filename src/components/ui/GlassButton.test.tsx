import GlassButton from './GlassButton';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

describe('GlassButton', () => {
  it('forwards native attributes and its disabled state', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();

    render(
      <GlassButton aria-describedby='button-help' data-testid='glass-button' disabled name='send' onClick={onClick}>
        Send
      </GlassButton>
    );

    const button = screen.getByRole('button', { name: 'Send' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-describedby', 'button-help');
    expect(button).toHaveAttribute('data-testid', 'glass-button');
    expect(button).toHaveAttribute('name', 'send');
    expect(button).toHaveAttribute('type', 'button');

    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('applies the requested shared variant and forwards clicks', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <GlassButton variant='danger' fit onClick={onClick}>
        Delete
      </GlassButton>
    );

    const button = screen.getByRole('button', { name: 'Delete' });
    expect(button).toHaveClass('w-fit', 'bg-red-600/50');
    await user.click(button);
    expect(onClick).toHaveBeenCalledOnce();
  });
});
