import { useState, type FormEvent } from 'react';
import { isValidLuhn } from '../utils/luhn';
import { detectCardBrand, formatCardNumber } from '../utils/cardBrand';
import { formatExpiry, isExpiryValid } from '../utils/cardExpiry';
import { isValidCvv } from '../utils/cvv';
import { CardBrandLogo } from '../components/CardBrandLogo';
import type { CardFormData } from '../hooks/useCheckoutFlow';
import type { CustomerInfo } from '../store/slices/checkoutSlice';
import styles from './CreditCardModal.module.css';

export interface CreditCardModalProps {
  isSubmitting: boolean;
  submitError: string | null;
  onSubmit: (data: { card: CardFormData; shipping: CustomerInfo }) => void;
}

interface FormState {
  number: string;
  expiry: string;
  cvc: string;
  cardHolder: string;
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  department: string;
}

type FormErrors = Partial<Record<keyof FormState, string>>;

const initialForm: FormState = {
  number: '',
  expiry: '',
  cvc: '',
  cardHolder: '',
  fullName: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  department: '',
};

function validate(form: FormState): FormErrors {
  const errors: FormErrors = {};

  if (!isValidLuhn(form.number)) {
    errors.number = 'Número de tarjeta inválido';
  }
  if (!isExpiryValid(form.expiry)) {
    errors.expiry = 'Fecha inválida o vencida (MM/YY)';
  }
  if (!isValidCvv(form.cvc)) {
    errors.cvc = 'CVV debe tener 3 o 4 dígitos';
  }
  if (!form.cardHolder.trim()) {
    errors.cardHolder = 'Nombre del titular requerido';
  }
  if (!form.fullName.trim()) {
    errors.fullName = 'Nombre requerido';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
    errors.email = 'Email inválido';
  }
  if (!form.address.trim()) {
    errors.address = 'Dirección requerida';
  }
  if (!form.city.trim()) {
    errors.city = 'Ciudad requerida';
  }

  return errors;
}

export function CreditCardModal({ isSubmitting, submitError, onSubmit }: CreditCardModalProps) {
  const [form, setForm] = useState<FormState>(initialForm);
  const [errors, setErrors] = useState<FormErrors>({});

  const brand = detectCardBrand(form.number);

  const handleChange = (field: keyof FormState, value: string) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const validationErrors = validate(form);
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) {
      return;
    }

    const [expMonth, expYear] = form.expiry.split('/');
    onSubmit({
      card: {
        number: form.number.replace(/\D/g, ''),
        cvc: form.cvc,
        expMonth,
        expYear,
        cardHolder: form.cardHolder,
      },
      shipping: {
        fullName: form.fullName,
        email: form.email,
        phone: form.phone || undefined,
        address: form.address,
        city: form.city,
        department: form.department || undefined,
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <h2 className={styles.title}>Datos de pago y envío</h2>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Tarjeta</h3>

        <div className={styles.field}>
          <label htmlFor="card-number">Número de tarjeta</label>
          <div className={styles.cardNumberRow}>
            <input
              id="card-number"
              inputMode="numeric"
              autoComplete="cc-number"
              placeholder="4242 4242 4242 4242"
              value={formatCardNumber(form.number)}
              onChange={(e) => handleChange('number', e.target.value)}
              aria-invalid={Boolean(errors.number)}
            />
            <span className={styles.brandBadge}>
              <CardBrandLogo brand={brand} />
            </span>
          </div>
          {errors.number && <span className={styles.errorText}>{errors.number}</span>}
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="card-expiry">Expiración (MM/YY)</label>
            <input
              id="card-expiry"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM/YY"
              value={form.expiry}
              onChange={(e) => handleChange('expiry', formatExpiry(e.target.value))}
              aria-invalid={Boolean(errors.expiry)}
            />
            {errors.expiry && <span className={styles.errorText}>{errors.expiry}</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="card-cvc">CVV</label>
            <input
              id="card-cvc"
              type="password"
              inputMode="numeric"
              autoComplete="cc-csc"
              maxLength={4}
              value={form.cvc}
              onChange={(e) => handleChange('cvc', e.target.value.replace(/\D/g, ''))}
              aria-invalid={Boolean(errors.cvc)}
            />
            {errors.cvc && <span className={styles.errorText}>{errors.cvc}</span>}
          </div>
        </div>

        <div className={styles.field}>
          <label htmlFor="card-holder">Nombre del titular</label>
          <input
            id="card-holder"
            autoComplete="cc-name"
            value={form.cardHolder}
            onChange={(e) => handleChange('cardHolder', e.target.value)}
            aria-invalid={Boolean(errors.cardHolder)}
          />
          {errors.cardHolder && <span className={styles.errorText}>{errors.cardHolder}</span>}
        </div>
      </section>

      <section className={styles.section}>
        <h3 className={styles.sectionTitle}>Envío</h3>

        <div className={styles.field}>
          <label htmlFor="full-name">Nombre completo</label>
          <input
            id="full-name"
            autoComplete="name"
            value={form.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
            aria-invalid={Boolean(errors.fullName)}
          />
          {errors.fullName && <span className={styles.errorText}>{errors.fullName}</span>}
        </div>

        <div className={styles.field}>
          <label htmlFor="email">Email</label>
          <input
            id="email"
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={(e) => handleChange('email', e.target.value)}
            aria-invalid={Boolean(errors.email)}
          />
          {errors.email && <span className={styles.errorText}>{errors.email}</span>}
        </div>

        <div className={styles.field}>
          <label htmlFor="address">Dirección</label>
          <input
            id="address"
            autoComplete="street-address"
            value={form.address}
            onChange={(e) => handleChange('address', e.target.value)}
            aria-invalid={Boolean(errors.address)}
          />
          {errors.address && <span className={styles.errorText}>{errors.address}</span>}
        </div>

        <div className={styles.row}>
          <div className={styles.field}>
            <label htmlFor="city">Ciudad</label>
            <input
              id="city"
              autoComplete="address-level2"
              value={form.city}
              onChange={(e) => handleChange('city', e.target.value)}
              aria-invalid={Boolean(errors.city)}
            />
            {errors.city && <span className={styles.errorText}>{errors.city}</span>}
          </div>

          <div className={styles.field}>
            <label htmlFor="phone">Teléfono</label>
            <input
              id="phone"
              type="tel"
              autoComplete="tel"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
          </div>
        </div>
      </section>

      <button type="submit" className={styles.submitButton} disabled={isSubmitting}>
        {isSubmitting ? 'Guardando...' : 'Continuar'}
      </button>
      {submitError && <p className={styles.formError}>{submitError}</p>}
    </form>
  );
}

export default CreditCardModal;
