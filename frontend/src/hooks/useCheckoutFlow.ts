import { useState, useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import {
  setCustomer,
  setCardSummary,
  resetCheckout,
  type CustomerInfo,
} from '../store/slices/checkoutSlice';
import { setStep, closeModal } from '../store/slices/uiSlice';
import {
  paymentStarted,
  paymentSucceeded,
  paymentFailed,
  resetTransaction,
} from '../store/slices/transactionSlice';
import { upsertCustomer } from '../services/customersService';
import { processPayment } from '../services/paymentsService';
import { detectCardBrand } from '../utils/cardBrand';

export interface CardFormData {
  number: string;
  cvc: string;
  expMonth: string;
  expYear: string;
  cardHolder: string;
}

export interface CheckoutStepSubmission {
  card: CardFormData;
  shipping: CustomerInfo;
}

// `cardData` is held only in this hook's in-memory state — it is never dispatched to
// Redux, so it can never end up persisted in localStorage.
export function useCheckoutFlow() {
  const dispatch = useAppDispatch();
  const [cardData, setCardData] = useState<CardFormData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submitCardStep = useCallback(
    async ({ card, shipping }: CheckoutStepSubmission) => {
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const customer = await upsertCustomer(shipping);
        dispatch(setCustomer({ customerId: customer.id, customer: shipping }));
        dispatch(
          setCardSummary({
            lastFour: card.number.slice(-4),
            brand: detectCardBrand(card.number),
          }),
        );
        setCardData(card);
        dispatch(setStep(3));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo guardar el cliente';
        setSubmitError(message);
      } finally {
        setIsSubmitting(false);
      }
    },
    [dispatch],
  );

  const confirmPayment = useCallback(
    async (customerId: string, productId: string, quantity: number) => {
      if (!cardData) {
        return;
      }
      dispatch(paymentStarted());
      try {
        const result = await processPayment({
          customerId,
          productId,
          quantity,
          card: cardData,
        });
        dispatch(
          paymentSucceeded({
            transactionId: result.transactionId,
            status: result.status,
            deliveryId: result.deliveryId,
          }),
        );
        // The card has been used — drop it from memory immediately.
        setCardData(null);
        dispatch(setStep(4));
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo procesar el pago';
        dispatch(paymentFailed(message));
      }
    },
    [dispatch, cardData],
  );

  const goBackToCardStep = useCallback(() => {
    dispatch(setStep(2));
  }, [dispatch]);

  const retryPayment = useCallback(() => {
    dispatch(resetTransaction());
    dispatch(setStep(2));
  }, [dispatch]);

  const closeCheckout = useCallback(() => {
    setCardData(null);
    dispatch(closeModal());
  }, [dispatch]);

  const restartCheckout = useCallback(() => {
    setCardData(null);
    dispatch(resetCheckout());
    dispatch(resetTransaction());
    dispatch(closeModal());
    dispatch(setStep(1));
  }, [dispatch]);

  return {
    cardData,
    isSubmitting,
    submitError,
    submitCardStep,
    confirmPayment,
    goBackToCardStep,
    retryPayment,
    closeCheckout,
    restartCheckout,
  };
}
