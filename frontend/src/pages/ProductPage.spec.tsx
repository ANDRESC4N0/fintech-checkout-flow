import { configureStore } from '@reduxjs/toolkit';
import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import checkoutReducer from '../store/slices/checkoutSlice';
import uiReducer from '../store/slices/uiSlice';
import { useProduct } from '../hooks/useProduct';
import ProductPage from './ProductPage';

jest.mock('../hooks/useProduct');

const mockedUseProduct = useProduct as jest.Mock;

function renderPage() {
  const store = configureStore({
    reducer: { checkout: checkoutReducer, ui: uiReducer },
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
});
