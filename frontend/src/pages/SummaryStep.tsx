import { formatPrice } from '../utils/currency';
import { BASE_FEE_CENTS, DELIVERY_FEE_CENTS } from '../utils/fees';
import { CardBrandLogo } from '../components/CardBrandLogo';
import type { CardBrand } from '../utils/cardBrand';
import styles from './SummaryStep.module.css';

export interface SummaryStepProps {
  productName: string;
  unitPrice: number;
  quantity: number;
  cardLastFour: string | null;
  cardBrand: CardBrand;
  isProcessing: boolean;
  error: string | null;
  onConfirm: () => void;
  onBack: () => void;
}

export function SummaryStep({
  productName,
  unitPrice,
  quantity,
  cardLastFour,
  cardBrand,
  isProcessing,
  error,
  onConfirm,
  onBack,
}: SummaryStepProps) {
  const subtotal = unitPrice * quantity;
  const total = subtotal + BASE_FEE_CENTS + DELIVERY_FEE_CENTS;

  return (
    <div>
      <h2 className={styles.title}>Resumen del pago</h2>

      <div className={styles.row}>
        <span>
          {productName} × {quantity}
        </span>
        <span>{formatPrice(subtotal)}</span>
      </div>
      <div className={styles.row}>
        <span>Tarifa de servicio</span>
        <span>{formatPrice(BASE_FEE_CENTS)}</span>
      </div>
      <div className={styles.row}>
        <span>Tarifa de envío</span>
        <span>{formatPrice(DELIVERY_FEE_CENTS)}</span>
      </div>
      <div className={`${styles.row} ${styles.total}`}>
        <span>Total</span>
        <span>{formatPrice(total)}</span>
      </div>

      <div className={styles.cardInfo}>
        <CardBrandLogo brand={cardBrand} />
        <span>•••• {cardLastFour}</span>
      </div>

      <div className={styles.actions}>
        <button
          type="button"
          className={styles.confirmButton}
          onClick={onConfirm}
          disabled={isProcessing}
        >
          {isProcessing && <span className={styles.spinner} aria-hidden="true" />}
          {isProcessing ? 'Procesando...' : 'Confirmar Pago'}
        </button>
        <button
          type="button"
          className={styles.backButton}
          onClick={onBack}
          disabled={isProcessing}
        >
          Volver
        </button>
      </div>

      {error && <p className={styles.errorText}>{error}</p>}
    </div>
  );
}

export default SummaryStep;
