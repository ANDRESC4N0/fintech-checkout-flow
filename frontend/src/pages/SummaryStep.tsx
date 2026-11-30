import { formatPrice } from '../utils/currency';
import { computeAmounts } from '../utils/computeAmounts';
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
  const { subtotal, baseFee, deliveryFee, totalAmount } = computeAmounts(unitPrice, quantity);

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
        <span>{formatPrice(baseFee)}</span>
      </div>
      <div className={styles.row}>
        <span>Tarifa de envío</span>
        <span>{formatPrice(deliveryFee)}</span>
      </div>
      <div className={`${styles.row} ${styles.total}`}>
        <span>Total</span>
        <span>{formatPrice(totalAmount)}</span>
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
