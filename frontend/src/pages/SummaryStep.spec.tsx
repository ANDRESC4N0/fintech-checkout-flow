import { render, screen, fireEvent } from '@testing-library/react';
import SummaryStep from './SummaryStep';

const baseProps = {
  productName: 'Audífonos Inalámbricos',
  unitPrice: 25990000,
  quantity: 2,
  cardLastFour: '4242',
  cardBrand: 'VISA' as const,
  isProcessing: false,
  error: null,
  onConfirm: jest.fn(),
  onBack: jest.fn(),
};

describe('SummaryStep', () => {
  it('shows the price breakdown: subtotal, fees and total', () => {
    render(<SummaryStep {...baseProps} />);

    expect(screen.getByText(/Audífonos Inalámbricos × 2/)).toBeInTheDocument();
    expect(screen.getByText('$ 519.800')).toBeInTheDocument(); // subtotal: 259.900 x 2
    expect(screen.getByText('$ 5.000')).toBeInTheDocument();
    expect(screen.getByText('$ 8.000')).toBeInTheDocument();
    expect(screen.getByText('$ 532.800')).toBeInTheDocument(); // total: subtotal + both fees
  });

  it('shows only the last four digits of the card, never the full number', () => {
    render(<SummaryStep {...baseProps} />);
    expect(screen.getByText('•••• 4242')).toBeInTheDocument();
    expect(screen.getByLabelText('Visa')).toBeInTheDocument();
  });

  it('calls onConfirm when "Confirmar Pago" is clicked', () => {
    const onConfirm = jest.fn();
    render(<SummaryStep {...baseProps} onConfirm={onConfirm} />);
    fireEvent.click(screen.getByRole('button', { name: /confirmar pago/i }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
  });

  it('calls onBack when "Volver" is clicked', () => {
    const onBack = jest.fn();
    render(<SummaryStep {...baseProps} onBack={onBack} />);
    fireEvent.click(screen.getByRole('button', { name: /volver/i }));
    expect(onBack).toHaveBeenCalledTimes(1);
  });

  it('shows a processing state and disables both buttons', () => {
    render(<SummaryStep {...baseProps} isProcessing={true} />);
    expect(screen.getByRole('button', { name: /procesando/i })).toBeDisabled();
    expect(screen.getByRole('button', { name: /volver/i })).toBeDisabled();
  });

  it('shows the error message when present', () => {
    render(<SummaryStep {...baseProps} error="El pago fue rechazado" />);
    expect(screen.getByText('El pago fue rechazado')).toBeInTheDocument();
  });
});
