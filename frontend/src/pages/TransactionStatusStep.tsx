import { formatPrice } from '../utils/currency';
import type { TransactionStatus } from '../store/slices/transactionSlice';
import styles from './TransactionStatusStep.module.css';

export interface TransactionStatusStepProps {
  status: Exclude<TransactionStatus, null>;
  transactionId: string | null;
  productName: string;
  quantity: number;
  totalAmount: number;
  address: string;
  city: string;
  onRetry: () => void;
  onBackToStart: () => void;
}

const STATUS_CONTENT: Record<
  Exclude<TransactionStatus, null>,
  { icon: string; title: string; message: string }
> = {
  APPROVED: {
    icon: '✓',
    title: 'Pago aprobado',
    message: 'Tu pedido fue confirmado y está siendo preparado para el envío.',
  },
  DECLINED: {
    icon: '✕',
    title: 'Pago declinado',
    message: 'Tu banco rechazó el pago. Puedes intentar de nuevo con otra tarjeta.',
  },
  PENDING: {
    icon: '…',
    title: 'Pago pendiente',
    message: 'Estamos confirmando tu pago. Esto puede tardar unos minutos.',
  },
  ERROR: {
    icon: '!',
    title: 'Ocurrió un error',
    message: 'No pudimos procesar tu pago. Por favor intenta de nuevo más tarde.',
  },
};

export function TransactionStatusStep({
  status,
  transactionId,
  productName,
  quantity,
  totalAmount,
  address,
  city,
  onRetry,
  onBackToStart,
}: TransactionStatusStepProps) {
  const content = STATUS_CONTENT[status];
  const variantClass = status.toLowerCase();

  return (
    <div>
      <div className={`${styles.badge} ${styles[`badge--${variantClass}`]}`} aria-hidden="true">
        {content.icon}
      </div>
      <h2 className={`${styles.title} ${styles[`title--${variantClass}`]}`}>{content.title}</h2>
      <p className={styles.message}>{content.message}</p>

      {transactionId && <p className={styles.transactionId}>N.° de transacción: {transactionId}</p>}

      <div className={styles.summary}>
        <div className={styles.summaryRow}>
          <span>Producto</span>
          <span>
            {productName} × {quantity}
          </span>
        </div>
        <div className={styles.summaryRow}>
          <span>Entrega</span>
          <span>
            {address}, {city}
          </span>
        </div>
        <div className={`${styles.summaryRow} ${styles.total}`}>
          <span>Total</span>
          <span>{formatPrice(totalAmount)}</span>
        </div>
      </div>

      <div className={styles.actions}>
        {status === 'DECLINED' && (
          <button type="button" className={styles.primaryButton} onClick={onRetry}>
            Reintentar
          </button>
        )}
        <button
          type="button"
          className={status === 'DECLINED' ? styles.secondaryButton : styles.primaryButton}
          onClick={onBackToStart}
        >
          Volver al inicio
        </button>
      </div>
    </div>
  );
}

export default TransactionStatusStep;
