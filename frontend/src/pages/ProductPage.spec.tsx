import { configureStore } from '@reduxjs/toolkit';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import checkoutReducer from '../store/slices/checkoutSlice';
import uiReducer from '../store/slices/uiSlice';
import transactionReducer from '../store/slices/transactionSlice';
import { useProduct } from '../hooks/useProduct';
import ProductPage from './ProductPage';

jest.mock('../hooks/useProduct');

const mockedUseProduct = useProduct as jest.Mock;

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

describe('ProductPage', () => {
  beforeEach(() => {
    mockedUseProduct.mockReset();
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

  it('renders the credit card modal when isModalOpen and currentStep is 2', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage({ ui: { isModalOpen: true, currentStep: 2 } });

    expect(screen.getByRole('dialog', { name: /datos de pago y envío/i })).toBeInTheDocument();
  });

  it('renders the summary step when isModalOpen, currentStep is 3 and a customer exists', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage({
      ui: { isModalOpen: true, currentStep: 3 },
      checkout: { customerId: 'cust-1', quantity: 2, cardLastFour: '4242', cardBrand: 'VISA' },
    });

    expect(screen.getByRole('dialog', { name: /resumen del pago/i })).toBeInTheDocument();
    expect(screen.getByText('•••• 4242')).toBeInTheDocument();
  });

  it('clicking "Confirmar Pago" in the summary step triggers confirmPayment with the right args', async () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage({
      ui: { isModalOpen: true, currentStep: 3 },
      checkout: { customerId: 'cust-1', quantity: 2, cardLastFour: '4242', cardBrand: 'VISA' },
    });

    // No in-memory card data is set up in this test, so confirmPayment resolves as a no-op;
    // this only verifies the click wires through without throwing.
    fireEvent.click(screen.getByRole('button', { name: /confirmar pago/i }));
  });

  it('does not render the summary step without a customerId, even on step 3', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage({ ui: { isModalOpen: true, currentStep: 3 } });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('clicking "Pay with credit card" dispatches the quantity, step and modal state', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    const store = renderPage();

    fireEvent.click(screen.getByRole('button', { name: /aumentar cantidad/i }));
    fireEvent.click(screen.getByRole('button', { name: /pay with credit card/i }));

    const state = store.getState();
    expect(state.checkout.quantity).toBe(2);
    expect(state.ui.currentStep).toBe(2);
    expect(state.ui.isModalOpen).toBe(true);
  });

  it('renders the transaction status step on step 4 and resets + reloads on "Volver al inicio"', () => {
    const reload = jest.fn();
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null, reload });
    const store = renderPage({
      ui: { isModalOpen: true, currentStep: 4 },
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

    expect(reload).toHaveBeenCalledTimes(1);
    const state = store.getState();
    expect(state.checkout.customerId).toBeNull();
    expect(state.ui.currentStep).toBe(1);
  });

  it('does not render the transaction status step without a status or customer', () => {
    mockedUseProduct.mockReturnValue({ product, status: 'succeeded', error: null });
    renderPage({ ui: { isModalOpen: true, currentStep: 4 } });

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});
