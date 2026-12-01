import axios from 'axios';
import type { CardFormData } from '../hooks/useCheckoutFlow';
import type { CardBrand } from '../utils/cardBrand';

export interface CardToken {
  token: string;
  lastFour: string;
  brand: CardBrand;
}

interface TokenizeCardResponse {
  data: {
    id: string;
    brand: string;
    last_four: string;
  };
}

const paymentProviderClient = axios.create({
  baseURL: import.meta.env.VITE_PAYMENT_PROVIDER_API_URL,
});

// Tokenizes the card directly against the payment gateway using its public key — the raw
// card number/CVC never travels to our own backend, only the resulting token does.
export async function tokenizeCard(card: CardFormData): Promise<CardToken> {
  const publicKey = import.meta.env.VITE_PAYMENT_PROVIDER_PUBLIC_KEY;

  const { data } = await paymentProviderClient.post<TokenizeCardResponse>(
    '/tokens/cards',
    {
      number: card.number,
      cvc: card.cvc,
      exp_month: card.expMonth,
      exp_year: card.expYear,
      card_holder: card.cardHolder,
    },
    { headers: { Authorization: `Bearer ${publicKey}` } },
  );

  return {
    token: data.data.id,
    lastFour: data.data.last_four,
    brand: normalizeBrand(data.data.brand),
  };
}

function normalizeBrand(brand: string): CardBrand {
  if (brand === 'VISA' || brand === 'MASTERCARD') {
    return brand;
  }
  return 'UNKNOWN';
}
