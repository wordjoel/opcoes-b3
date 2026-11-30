import { describe, expect, it, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MetricCard } from '../MetricCard';

describe('MetricCard', () => {
  it('renderiza rótulo, valor e subtexto', () => {
    render(<MetricCard label="IBOV" value="130.000" subtext="Base demonstrativa" />);
    expect(screen.getByText('IBOV')).toBeInTheDocument();
    expect(screen.getByText('130.000')).toBeInTheDocument();
    expect(screen.getByText('Base demonstrativa')).toBeInTheDocument();
  });

  it('é clicável e dispara onClick quando fornecido', () => {
    const onClick = vi.fn();
    render(<MetricCard label="ROI" value="+12%" onClick={onClick} />);
    screen.getByRole('button').click();
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('não renderiza delta quando ausente', () => {
    render(<MetricCard label="Risco" value="Baixo" />);
    expect(screen.queryByText(/delta/i)).not.toBeInTheDocument();
  });
});