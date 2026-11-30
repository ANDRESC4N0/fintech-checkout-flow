import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useProduct } from '../hooks/useProduct';
import { useCheckoutFlow } from '../hooks/useCheckoutFlow';
import { useAppDispatch, useAppSelector } from '../store/hooks';
import { setQuantity } from '../store/slices/checkoutSlice';
import { setStep } from '../store/slices/uiSlice';
import { formatPrice } from '../utils/currency';
import { clampQuantity } from '../utils/quantity';
import { computeAmounts } from '../utils/computeAmounts';
import Modal from '../components/Modal';
import CreditCardModal from './CreditCardModal';
import SummaryStep from './SummaryStep';
import TransactionStatusStep from './TransactionStatusStep';
import styles from './ProductPage.module.css';

export function ProductPage() {
  const { id } = useParams<{ id: string }>();
  const { product, status, error, reload } = useProduct(id);
  const dispatch = useAppDispatch();
  const [quantity, setLocalQuantity] = useState(1);
  const { currentStep } = useAppSelector((state) => state.ui);
  const checkout = useAppSelector((state) => state.checkout);
  const transaction = useAppSelector((state) => state.transaction);
  const {
    cardData,
    isSubmitting,
    submitError,
    submitCardStep,
    confirmPayment,
    goBackToCardStep,
    retryPayment,
    closeCheckout,
    restartCheckout,
  } = useCheckoutFlow();

  useEffect(() => {
    if (product) {
      setLocalQuantity((prev) => clampQuantity(prev, product.stock));
    }
  }, [product]);

  // Resilience: a page refresh restores `currentStep` from localStorage, but the full
  // card number never survives a refresh (by design), and a transaction's final status
  // might be missing if storage was cleared or corrupted. Bounce back to a step that has
  // everything it needs instead of showing a dead-end screen. This check only makes sense
  // once, right after mount (i.e. right after a fresh load/refresh) — it must not re-run
  // as cardData/currentStep change during normal in-session progress through the steps.
  const hasCheckedStepIntegrity = useRef(false);
  useEffect(() => {
    if (hasCheckedStepIntegrity.current) {
      return;
    }
    hasCheckedStepIntegrity.current = true;

    if (currentStep === 3) {
      if (!checkout.customerId) {
        restartCheckout();
      } else if (!cardData) {
        goBackToCardStep();
      }
    } else if (currentStep === 4 && !transaction.status) {
      restartCheckout();
    }
  }, [
    currentStep,
    checkout.customerId,
    cardData,
    transaction.status,
    restartCheckout,
    goBackToCardStep,
  ]);

  if (status === 'loading' || status === 'idle') {
    return <div className="page-status">Cargando producto...</div>;
  }

  if (status === 'failed' || !product) {
    return (
      <div className="page-status page-status--error">
        {error ?? 'No se pudo cargar el producto'}
      </div>
    );
  }

  const outOfStock = product.stock === 0;

  const handleDecrease = () => setLocalQuantity((q) => clampQuantity(q - 1, product.stock));
  const handleIncrease = () => setLocalQuantity((q) => clampQuantity(q + 1, product.stock));
  const handleQuantityChange = (raw: string) =>
    setLocalQuantity(clampQuantity(Number(raw), product.stock));

  const handlePayClick = () => {
    dispatch(setQuantity(quantity));
    dispatch(setStep(2));
  };

  const handleBackToStart = () => {
    restartCheckout();
    setLocalQuantity(1);
    reload();
  };

  return (
    <main className={styles.page}>
      <img
        className={styles.image}
        src={product.imageUrl ?? undefined}
        alt={product.name}
        loading="lazy"
      />
      <h1 className={styles.name}>{product.name}</h1>
      <p className={styles.description}>{product.description}</p>
      <p className={styles.price}>{formatPrice(product.price)}</p>
      <p className={`${styles.stock} ${outOfStock ? styles['stock--out'] : ''}`}>
        {outOfStock ? 'Sin stock' : `${product.stock} unidades disponibles`}
      </p>

      <div className={styles.quantityRow}>
        <button
          type="button"
          className={styles.quantityButton}
          onClick={handleDecrease}
          disabled={outOfStock || quantity <= 1}
          aria-label="Disminuir cantidad"
        >
          −
        </button>
        <input
          className={styles.quantityInput}
          type="number"
          min={1}
          max={product.stock}
          value={quantity}
          disabled={outOfStock}
          onChange={(e) => handleQuantityChange(e.target.value)}
          aria-label="Cantidad"
        />
        <button
          type="button"
          className={styles.quantityButton}
          onClick={handleIncrease}
          disabled={outOfStock || quantity >= product.stock}
          aria-label="Aumentar cantidad"
        >
          +
        </button>
      </div>

      <button
        type="button"
        className={styles.payButton}
        onClick={handlePayClick}
        disabled={outOfStock}
      >
        Pay with credit card
      </button>

      {currentStep === 2 && (
        <Modal onClose={closeCheckout} title="Datos de pago y envío">
          <CreditCardModal
            isSubmitting={isSubmitting}
            submitError={submitError}
            onSubmit={submitCardStep}
          />
        </Modal>
      )}

      {currentStep === 3 && checkout.customerId && (
        <Modal onClose={closeCheckout} title="Resumen del pago">
          <SummaryStep
            productName={product.name}
            unitPrice={product.price}
            quantity={checkout.quantity}
            cardLastFour={checkout.cardLastFour}
            cardBrand={checkout.cardBrand ?? 'UNKNOWN'}
            isProcessing={transaction.isProcessing}
            error={transaction.error}
            onConfirm={() => confirmPayment(checkout.customerId!, product.id, checkout.quantity)}
            onBack={goBackToCardStep}
          />
        </Modal>
      )}

      {currentStep === 4 && transaction.status && checkout.customer && (
        <Modal onClose={closeCheckout} title="Estado del pago">
          <TransactionStatusStep
            status={transaction.status}
            transactionId={transaction.transactionId}
            productName={product.name}
            quantity={checkout.quantity}
            totalAmount={computeAmounts(product.price, checkout.quantity).totalAmount}
            address={checkout.customer.address}
            city={checkout.customer.city}
            onRetry={retryPayment}
            onBackToStart={handleBackToStart}
          />
        </Modal>
      )}
    </main>
  );
}

export default ProductPage;
