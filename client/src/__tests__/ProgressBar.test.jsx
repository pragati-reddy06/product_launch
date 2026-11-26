import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import ProgressBar from '../components/ProgressBar';

describe('ProgressBar Component', () => {
  it('renders correct pre-order count and target', () => {
    render(<ProgressBar current={25} target={100} />);
    
    expect(screen.getByText('25 pre-orders')).toBeInTheDocument();
    expect(screen.getByText('25% of 100')).toBeInTheDocument();
  });

  it('caps percentage at 100% when pre-orders exceed target', () => {
    render(<ProgressBar current={150} target={100} />);
    
    expect(screen.getByText('150 pre-orders')).toBeInTheDocument();
    expect(screen.getByText('100% of 100')).toBeInTheDocument();
  });
});
