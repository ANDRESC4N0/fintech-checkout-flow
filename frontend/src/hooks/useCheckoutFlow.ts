import { useState, useCallback } from 'react';
import { useAppDispatch } from '../store/hooks';
import {
  setCustomer,
  setCardSummary,
  resetCheckout,
  type CustomerInfo,
} from '../store/slices/checkoutSlice';
import { setStep } from '../store/slices/uiSlice';
import {
  paymentStarted,
  paymentSucceeded,
  paymentFailed,
  resetTransaction,
} from '../store/slices/transactionSlice';
import { upsertCustomer } from '../services/customersService';
import { processPayment } from '../services/paymentsService';
import { tokenizeCard, type CardToken } from '../services/cardTokenizationService';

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

// The card number/CVC only ever exist transiently inside submitCardStep, long enough to
// tokenize them against the gateway. From then on only the resulting token is kept in this
// hook's in-memory state — it is never dispatched to Redux, so it can never end up persisted
// in localStorage, and it never reaches our own backend.
export function useCheckoutFlow() {
  const dispatch = useAppDispatch();
  const [cardToken, setCardToken] = useState<CardToken | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submitCardStep = useCallback(
    async ({ card, shipping }: CheckoutStepSubmission) => {
      setIsSubmitting(true);
      setSubmitError(null);
      try {
        const [customer, token] = await Promise.all([upsertCustomer(shipping), tokenizeCard(card)]);
        // Set the in-memory token before any dispatch: React state updates and Redux
        // dispatches are not guaranteed to land in the same render pass once resumed
        // after an awaited promise, so the step must never advance ahead of the data
        // it depends on.
        setCardToken(token);
        dispatch(setCustomer({ customerId: customer.id, customer: shipping }));
        dispatch(setCardSummary({ lastFour: token.lastFour, brand: token.brand }));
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
      if (!cardToken) {
        return;
      }
      dispatch(paymentStarted());
      try {
        const result = await processPayment({
          customerId,
          productId,
          quantity,
          cardToken: cardToken.token,
          cardLastFour: cardToken.lastFour,
          cardBrand: cardToken.brand,
        });
        dispatch(
          paymentSucceeded({
            transactionId: result.transactionId,
            status: result.status,
            deliveryId: result.deliveryId,
          }),
        );
        dispatch(setStep(4));
        // Only drop the token from memory once the step has already moved past the
        // point that depends on it, for the same reason as in submitCardStep above.
        setCardToken(null);
      } catch (err) {
        const message = err instanceof Error ? err.message : 'No se pudo procesar el pago';
        dispatch(paymentFailed(message));
      }
    },
    [dispatch, cardToken],
  );

  const goBackToCardStep = useCallback(() => {
    dispatch(setStep(2));
  }, [dispatch]);

  const retryPayment = useCallback(() => {
    dispatch(resetTransaction());
    dispatch(setStep(2));
  }, [dispatch]);

  const closeCheckout = useCallback(() => {
    setCardToken(null);
    dispatch(setStep(1));
  }, [dispatch]);

  const restartCheckout = useCallback(() => {
    setCardToken(null);
    dispatch(resetCheckout());
    dispatch(resetTransaction());
    dispatch(setStep(1));
  }, [dispatch]);

  return {
    cardToken,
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
