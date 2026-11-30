import { render, screen, fireEvent } from '@testing-library/react';
import TransactionStatusStep from './TransactionStatusStep';

const baseProps = {
  transactionId: 'txn-1',
  productName: 'Audífonos Inalámbricos',
  quantity: 2,
  totalAmount: 53280000,
  address: 'Calle 123 #45-67',
  city: 'Bogotá',
  onRetry: jest.fn(),
  onBackToStart: jest.fn(),
};

describe('TransactionStatusStep', () => {
  it('shows the APPROVED state with the transaction id and order summary', () => {
    render(<TransactionStatusStep {...baseProps} status="APPROVED" />);

    expect(screen.getByText('Pago aprobado')).toBeInTheDocument();
    expect(screen.getByText(/txn-1/)).toBeInTheDocument();
    expect(screen.getByText(/Audífonos Inalámbricos × 2/)).toBeInTheDocument();
    expect(screen.getByText(/Calle 123 #45-67, Bogotá/)).toBeInTheDocument();
    expect(screen.getByText('$ 532.800')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /reintentar/i })).not.toBeInTheDocument();
  });

  it('shows the DECLINED state with a retry option', () => {
    const onRetry = jest.fn();
    render(<TransactionStatusStep {...baseProps} status="DECLINED" onRetry={onRetry} />);

    expect(screen.getByText('Pago declinado')).toBeInTheDocument();
    const retryButton = screen.getByRole('button', { name: /reintentar/i });
    fireEvent.click(retryButton);
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('shows the PENDING state', () => {
    render(<TransactionStatusStep {...baseProps} status="PENDING" />);
    expect(screen.getByText('Pago pendiente')).toBeInTheDocument();
  });

  it('shows the ERROR state', () => {
    render(<TransactionStatusStep {...baseProps} status="ERROR" />);
    expect(screen.getByText('Ocurrió un error')).toBeInTheDocument();
  });

  it('omits the transaction id line when there is none', () => {
    render(<TransactionStatusStep {...baseProps} status="ERROR" transactionId={null} />);
    expect(screen.queryByText(/N\.° de transacción/)).not.toBeInTheDocument();
  });

  it('calls onBackToStart when "Volver al inicio" is clicked', () => {
    const onBackToStart = jest.fn();
    render(
      <TransactionStatusStep {...baseProps} status="APPROVED" onBackToStart={onBackToStart} />,
    );
    fireEvent.click(screen.getByRole('button', { name: /volver al inicio/i }));
    expect(onBackToStart).toHaveBeenCalledTimes(1);
  });
});
