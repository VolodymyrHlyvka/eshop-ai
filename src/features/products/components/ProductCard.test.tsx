import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { ProductCard } from './ProductCard';

const product = {
  id: '1', name: 'Wireless Mouse', price: 24.99,
  image: '/images/products/wireless-mouse.svg',
  description: 'Compact wireless mouse.', category: 'Electronics',
};

describe('ProductCard', () => {
  it('renders the six-field model as a browse-only card with USD price', () => {
    render(<ProductCard product={product} />);
    expect(screen.getByRole('heading', { name: product.name })).toBeInTheDocument();
    expect(screen.getByText('$24.99')).toBeInTheDocument();
    expect(screen.getByText(product.category)).toBeInTheDocument();
    expect(screen.getByText(product.description)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: product.name })).toHaveAttribute('src', product.image);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
  it('uses the fallback image and does not loop if it also fails', () => {
    render(<ProductCard product={product} />);
    const img = screen.getByRole('img', { name: product.name });
    fireEvent.error(img);
    expect(img).toHaveAttribute('src', '/images/products/fallback.svg');
    fireEvent.error(img);
    expect(img).toHaveAttribute('src', '/images/products/fallback.svg');
  });
});
