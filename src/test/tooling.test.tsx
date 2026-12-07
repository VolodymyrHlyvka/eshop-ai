import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('test infrastructure', () => {
  it('renders React in jsdom with jest-dom matchers', () => {
    render(<h1>Tooling smoke test</h1>);
    expect(screen.getByRole('heading', { name: 'Tooling smoke test' })).toBeInTheDocument();
  });
});
