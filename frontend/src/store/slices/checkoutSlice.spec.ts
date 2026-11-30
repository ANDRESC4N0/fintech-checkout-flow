import reducer, {
  initialCheckoutState,
  setQuantity,
  setCustomer,
  setAmounts,
  setCardSummary,
  resetCheckout,
  type CustomerInfo,
  type CheckoutAmounts,
} from './checkoutSlice';

const customer: CustomerInfo = {
  fullName: 'Juana Pérez',
  email: 'juana@example.com',
  address: 'Calle 123',
  city: 'Bogotá',
};

const amounts: CheckoutAmounts = {
  unitPrice: 25990000,
  quantity: 2,
  baseFee: 500000,
  deliveryFee: 800000,
  totalAmount: 53280000,
};

describe('checkoutSlice', () => {
  it('returns the initial state', () => {
    expect(reducer(undefined, { type: 'unknown' })).toEqual(initialCheckoutState);
  });

  it('setQuantity updates the quantity', () => {
    const state = reducer(initialCheckoutState, setQuantity(3));
    expect(state.quantity).toBe(3);
  });

  it('setCustomer stores the customer id and info', () => {
    const state = reducer(initialCheckoutState, setCustomer({ customerId: 'cust-1', customer }));
    expect(state.customerId).toBe('cust-1');
    expect(state.customer).toEqual(customer);
  });

  it('setAmounts stores the fee breakdown', () => {
    const state = reducer(initialCheckoutState, setAmounts(amounts));
    expect(state.amounts).toEqual(amounts);
  });

  it('setCardSummary stores only the last four digits and brand', () => {
    const state = reducer(
      initialCheckoutState,
      setCardSummary({ lastFour: '4242', brand: 'VISA' }),
    );
    expect(state.cardLastFour).toBe('4242');
    expect(state.cardBrand).toBe('VISA');
    expect(JSON.stringify(state)).not.toMatch(/\d{13,19}/);
  });

  it('resetCheckout restores the initial state', () => {
    const dirty = reducer(initialCheckoutState, setQuantity(5));
    expect(reducer(dirty, resetCheckout())).toEqual(initialCheckoutState);
  });
});
