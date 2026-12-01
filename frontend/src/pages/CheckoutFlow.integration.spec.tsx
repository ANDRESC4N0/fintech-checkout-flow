import { configureStore } from '@reduxjs/toolkit';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import productReducer from '../store/slices/productSlice';
import checkoutReducer from '../store/slices/checkoutSlice';
import transactionReducer from '../store/slices/transactionSlice';
import uiReducer from '../store/slices/uiSlice';
import { fetchProductById } from '../services/productsService';
import { upsertCustomer } from '../services/customersService';
import { processPayment } from '../services/paymentsService';
import { tokenizeCard } from '../services/cardTokenizationService';
import ProductPage from './ProductPage';

// Only the service layer is mocked here — hooks, slices and components are all real,
// so this exercises the full 1 → 2 → 3 → 4 → 5 → 1 flow as a single integration test.
jest.mock('../services/productsService');
jest.mock('../services/customersService');
jest.mock('../services/paymentsService');
jest.mock('../services/cardTokenizationService');

const mockedFetchProductById = fetchProductById as jest.Mock;
const mockedUpsertCustomer = upsertCustomer as jest.Mock;
const mockedProcessPayment = processPayment as jest.Mock;
const mockedTokenizeCard = tokenizeCard as jest.Mock;

function renderCheckout(preloadedState?: Record<string, unknown>) {
  const store = configureStore({
    reducer: {
      product: productReducer,
      checkout: checkoutReducer,
      transaction: transactionReducer,
      ui: uiReducer,
    },
    ...(preloadedState ? { preloadedState } : {}),
  });
  render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/products/prod-1']}>
        <Routes>
          <Route path="/products/:id" element={<ProductPage />} />
        </Routes>
      </MemoryRouter>
    </Provider>,
  );
  return store;
}

const productWithOneUnitLeft = {
  id: 'prod-1',
  name: 'Audífonos Inalámbricos',
  description: 'Cancelación de ruido',
  price: 25990000,
  stock: 1,
  imageUrl: null,
};

describe('Checkout flow (integration)', () => {
  beforeEach(() => {
    mockedFetchProductById.mockReset();
    mockedUpsertCustomer.mockReset();
    mockedProcessPayment.mockReset();
    mockedTokenizeCard.mockReset();
    mockedTokenizeCard.mockResolvedValue({ token: 'tok_123', lastFour: '4242', brand: 'VISA' });
  });

  it('completes 1 → 2 → 3 → 4 → 5 → 1 and shows "Sin stock" after buying the last unit', async () => {
    // Step 1: product has exactly one unit left.
    mockedFetchProductById.mockResolvedValueOnce(productWithOneUnitLeft);
    renderCheckout();

    await screen.findByText('Audífonos Inalámbricos');
    expect(screen.getByText(/1 unidades disponibles/i)).toBeInTheDocument();

    // Step 1 → 2: open the card modal.
    fireEvent.click(screen.getByRole('button', { name: /pay with credit card/i }));
    await screen.findByText('Datos de pago y envío');

    // Step 2: fill in card + shipping, upsertCustomer resolves with a customer id.
    mockedUpsertCustomer.mockResolvedValue({
      id: 'cust-1',
      fullName: 'Juana Pérez',
      email: 'juana@example.com',
      address: 'Calle 123 #45-67',
      city: 'Bogotá',
    });
    fireEvent.change(screen.getByLabelText(/número de tarjeta/i), {
      target: { value: '4242424242424242' },
    });
    fireEvent.change(screen.getByLabelText(/expiración/i), { target: { value: '1230' } });
    fireEvent.change(screen.getByLabelText(/cvv/i), { target: { value: '123' } });
    fireEvent.change(screen.getByLabelText(/nombre del titular/i), {
      target: { value: 'Juana Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/^nombre completo$/i), {
      target: { value: 'Juana Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/^email$/i), {
      target: { value: 'juana@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/^dirección$/i), {
      target: { value: 'Calle 123 #45-67' },
    });
    fireEvent.change(screen.getByLabelText(/^ciudad$/i), { target: { value: 'Bogotá' } });
    fireEvent.click(screen.getByRole('button', { name: /continuar/i }));

    // Step 2 → 3: summary with the breakdown and last-four digits.
    await screen.findByText('Resumen del pago');
    expect(screen.getByText('•••• 4242')).toBeInTheDocument();

    // Step 3 → 4: confirm payment, APPROVED.
    mockedProcessPayment.mockResolvedValue({
      transactionId: 'txn-1',
      status: 'APPROVED',
      deliveryId: 'deliv-1',
    });
    fireEvent.click(screen.getByRole('button', { name: /confirmar pago/i }));

    await screen.findByText('Pago aprobado', {}, { timeout: 3000 });
    expect(screen.getByText(/txn-1/)).toBeInTheDocument();

    // Step 4 → 5 → 1: "Volver al inicio" re-fetches the product, which now has 0 stock.
    mockedFetchProductById.mockResolvedValueOnce({ ...productWithOneUnitLeft, stock: 0 });
    fireEvent.click(screen.getByRole('button', { name: /volver al inicio/i }));

    await waitFor(() => expect(screen.getByText('Sin stock')).toBeInTheDocument());
    expect(screen.getByRole('button', { name: /pay with credit card/i })).toBeDisabled();
    expect(mockedFetchProductById).toHaveBeenCalledTimes(2);

    // The modal is gone and checkout data was cleared.
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

const recoveredCustomer = {
  fullName: 'Juana Pérez',
  email: 'juana@example.com',
  address: 'Calle 123 #45-67',
  city: 'Bogotá',
};

// These simulate what store.ts rehydrates from localStorage after a real page refresh:
// product/checkout/transaction state and the current step survive, but the full card
// number never does (it never enters Redux in the first place).
describe('Session recovery after a simulated refresh', () => {
  beforeEach(() => {
    mockedFetchProductById.mockReset();
  });

  it('restores the status step directly when refreshing on step 4 with a resolved transaction', async () => {
    mockedFetchProductById.mockResolvedValue(productWithOneUnitLeft);
    renderCheckout({
      ui: { currentStep: 4, isLoading: false, error: null },
      checkout: {
        customerId: 'cust-1',
        customer: recoveredCustomer,
        quantity: 1,
        amounts: null,
        cardLastFour: '4242',
        cardBrand: 'VISA',
      },
      transaction: {
        transactionId: 'txn-1',
        deliveryId: 'deliv-1',
        status: 'APPROVED',
        isProcessing: false,
        error: null,
      },
    });

    await screen.findByText('Pago aprobado');
    expect(screen.getByText(/txn-1/)).toBeInTheDocument();
  });

  it('bounces back to the card step when refreshing on step 3 (the card never survives a refresh)', async () => {
    mockedFetchProductById.mockResolvedValue(productWithOneUnitLeft);
    renderCheckout({
      ui: { currentStep: 3, isLoading: false, error: null },
      checkout: {
        customerId: 'cust-1',
        customer: recoveredCustomer,
        quantity: 1,
        amounts: null,
        cardLastFour: '4242',
        cardBrand: 'VISA',
      },
      transaction: {
        transactionId: null,
        deliveryId: null,
        status: null,
        isProcessing: false,
        error: null,
      },
    });

    await screen.findByText('Datos de pago y envío');
    expect(screen.queryByText('Resumen del pago')).not.toBeInTheDocument();
  });

  it('bounces back to the product page when refreshing on step 4 without a transaction status', async () => {
    mockedFetchProductById.mockResolvedValue(productWithOneUnitLeft);
    const store = renderCheckout({
      ui: { currentStep: 4, isLoading: false, error: null },
      checkout: {
        customerId: null,
        customer: null,
        quantity: 1,
        amounts: null,
        cardLastFour: null,
        cardBrand: null,
      },
      transaction: {
        transactionId: null,
        deliveryId: null,
        status: null,
        isProcessing: false,
        error: null,
      },
    });

    await screen.findByText('Audífonos Inalámbricos');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(store.getState().ui.currentStep).toBe(1);
  });
});
