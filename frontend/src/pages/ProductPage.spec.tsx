import { configureStore } from '@reduxjs/toolkit';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import checkoutReducer from '../store/slices/checkoutSlice';
import uiReducer from '../store/slices/uiSlice';
import transactionReducer from '../store/slices/transactionSlice';
import { useProduct } from '../hooks/useProduct';
import { useCheckoutFlow } from '../hooks/useCheckoutFlow';
import ProductPage from './ProductPage';

jest.mock('../hooks/useProduct');
jest.mock('../hooks/useCheckoutFlow');

const mockedUseProduct = useProduct as jest.Mock;
const mockedUseCheckoutFlow = useCheckoutFlow as jest.Mock;

function buildCheckoutFlow(overrides: Record<string, unknown> = {}) {
  return {
    cardData: null,
    isSubmitting: false,
    submitError: null,
    submitCardStep: jest.fn(),
    confirmPayment: jest.fn(),
    goBackToCardStep: jest.fn(),
    retryPayment: jest.fn(),
    closeCheckout: jest.fn(),
    restartCheckout: jest.fn(),
    ...overrides,
  };
}

function renderPage(preloadedState?: {
  ui?: Partial<ReturnType<typeof uiReducer>>;
  checkout?: Partial<ReturnType<typeof checkoutReducer>>;
  transaction?: Partial<ReturnType<typeof transactionReducer>>;
}) {
  const store = configureStore({
    reducer: { checkout: checkoutReducer, ui: uiReducer, transaction: transactionReducer },
    preloadedState: {
      ui: { ...uiReducer(undefined, { type: '@@INIT' }), ...preloadedState?.ui },
      checkout: { ...checkoutReducer(undefined, { type: '@@INIT' }), ...preloadedState?.checkout },
      transaction: {
        ...transactionReducer(undefined, { type: '@@INIT' }),
        ...preloadedState?.transaction,
      },
    },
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

const product = {
  id: 'prod-1',
  name: 'Audífonos Inalámbricos',
  description: 'Cancelación de ruido',
  price: 25990000,
  stock: 3,
  imageUrl: 'https://example.com/img.jpg',
};

const card = {
  number: '4242424242424242',
  cvc: '123',
  expMonth: '12',
  expYear: '29',
  cardHolder: 'Juana Pérez',
};

describe('ProductPage', () => {
  beforeEach(() => {
    mockedUseProduct.mockReset();
    mockedUseCheckoutFlow.mockReset();
    mockedUseCheckoutFlow.mockReturnValue(buildCheckoutFlow());
  });

  it('shows a loading state', () => {
    mockedUseProduct.mockReturnValue({ product: null, status: 'loading', error: null });
    renderPage();
    expect(screen.getByText(/cargando producto/i)).toBeInTheDocument();
  });

  it('shows an error state', () => {
    mockedUseProduct.mockReturnValue({
      product: null,
      status: 'failed',
      error: 'boom',
    });
    renderPage();
    expect(screen.getByText('boom')).toBeInTheDocument();
  });

  it('falls back to a generic error message when none is provided', () => {
    mockedUseProduct.mockReturnValue({ product: null, status: 'failed', error: null });
    renderPage();
    expect(screen.getByText(/no se pudo cargar el producto/i)).toBeInTheDocument();
  });

  it('renders the product details once loaded', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage();

    expect(screen.getByText('Audífonos Inalámbricos')).toBeInTheDocument();
    expect(screen.getByText('Cancelación de ruido')).toBeInTheDocument();
    expect(screen.getByText(/3 unidades disponibles/i)).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Audífonos Inalámbricos' })).toHaveAttribute(
      'loading',
      'lazy',
    );
  });

  it('renders without an image src when imageUrl is null', () => {
    mockedUseProduct.mockReturnValue({
      product: { ...product, imageUrl: null },
      status: 'succeeded',
      error: null,
    });
    renderPage();
    expect(screen.getByRole('img', { name: product.name })).not.toHaveAttribute('src');
  });

  it('shows "Sin stock" and disables everything when stock is 0', () => {
    mockedUseProduct.mockReturnValue({
      product: { ...product, stock: 0 },
      status: 'succeeded',
      error: null,
    });
    renderPage();

    expect(screen.getByText('Sin stock')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /pay with credit card/i })).toBeDisabled();
  });

  it('the quantity selector cannot go below 1 or above stock', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage();

    const increase = screen.getByRole('button', { name: /aumentar cantidad/i });
    const decrease = screen.getByRole('button', { name: /disminuir cantidad/i });
    const input = screen.getByRole('spinbutton', { name: /cantidad/i });

    expect(input).toHaveValue(1);
    fireEvent.click(decrease);
    expect(input).toHaveValue(1);

    fireEvent.click(increase);
    fireEvent.click(increase);
    fireEvent.click(increase);
    fireEvent.click(increase);
    expect(input).toHaveValue(3);
  });

  it('typing a quantity directly clamps it between 1 and stock', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage();

    const input = screen.getByRole('spinbutton', { name: /cantidad/i });

    fireEvent.change(input, { target: { value: '2' } });
    expect(input).toHaveValue(2);

    fireEvent.change(input, { target: { value: '999' } });
    expect(input).toHaveValue(3);
  });

  it('renders the credit card modal when currentStep is 2', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage({ ui: { currentStep: 2 } });

    expect(screen.getByRole('dialog', { name: /datos de pago y envío/i })).toBeInTheDocument();
  });

  it('renders the summary step when currentStep is 3, a customer exists and the card is in memory', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    mockedUseCheckoutFlow.mockReturnValue(buildCheckoutFlow({ cardData: card }));
    renderPage({
      ui: { currentStep: 3 },
      checkout: { customerId: 'cust-1', quantity: 2, cardLastFour: '4242', cardBrand: 'VISA' },
    });

    expect(screen.getByRole('dialog', { name: /resumen del pago/i })).toBeInTheDocument();
    expect(screen.getByText('•••• 4242')).toBeInTheDocument();
  });

  it('clicking "Confirmar Pago" in the summary step calls confirmPayment with the right args', () => {
    const confirmPayment = jest.fn();
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    mockedUseCheckoutFlow.mockReturnValue(buildCheckoutFlow({ cardData: card, confirmPayment }));
    renderPage({
      ui: { currentStep: 3 },
      checkout: { customerId: 'cust-1', quantity: 2, cardLastFour: '4242', cardBrand: 'VISA' },
    });

    fireEvent.click(screen.getByRole('button', { name: /confirmar pago/i }));

    expect(confirmPayment).toHaveBeenCalledWith('cust-1', 'prod-1', 2);
  });

  it('bounces back (restartCheckout) on step 3 without a customerId, even if preloaded', () => {
    const restartCheckout = jest.fn();
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    mockedUseCheckoutFlow.mockReturnValue(buildCheckoutFlow({ restartCheckout }));
    renderPage({ ui: { currentStep: 3 } });

    expect(restartCheckout).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('bounces back (goBackToCardStep) on step 3 when the card is missing from memory', () => {
    const goBackToCardStep = jest.fn();
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    mockedUseCheckoutFlow.mockReturnValue(buildCheckoutFlow({ goBackToCardStep }));
    renderPage({
      ui: { currentStep: 3 },
      checkout: { customerId: 'cust-1', quantity: 2 },
    });

    expect(goBackToCardStep).toHaveBeenCalledTimes(1);
  });

  it('clicking "Pay with credit card" dispatches the quantity and step', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    const store = renderPage();

    fireEvent.click(screen.getByRole('button', { name: /aumentar cantidad/i }));
    fireEvent.click(screen.getByRole('button', { name: /pay with credit card/i }));

    const state = store.getState();
    expect(state.checkout.quantity).toBe(2);
    expect(state.ui.currentStep).toBe(2);
  });

  it('renders the transaction status step on step 4 and wires "Volver al inicio" to restartCheckout + reload', () => {
    const reload = jest.fn();
    const restartCheckout = jest.fn();
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null, reload });
    mockedUseCheckoutFlow.mockReturnValue(buildCheckoutFlow({ restartCheckout }));
    renderPage({
      ui: { currentStep: 4 },
      checkout: {
        customerId: 'cust-1',
        customer: {
          fullName: 'Juana Pérez',
          email: 'juana@example.com',
          address: 'Calle 123',
          city: 'Bogotá',
        },
        quantity: 2,
      },
      transaction: { transactionId: 'txn-1', status: 'APPROVED', deliveryId: 'deliv-1' },
    });

    expect(screen.getByText('Pago aprobado')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /volver al inicio/i }));

    expect(restartCheckout).toHaveBeenCalledTimes(1);
    expect(reload).toHaveBeenCalledTimes(1);
  });

  it('bounces back (restartCheckout) on step 4 without a transaction status', () => {
    const restartCheckout = jest.fn();
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    mockedUseCheckoutFlow.mockReturnValue(buildCheckoutFlow({ restartCheckout }));
    renderPage({ ui: { currentStep: 4 } });

    expect(restartCheckout).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
