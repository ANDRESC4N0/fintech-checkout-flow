import { render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { fetchProducts } from '../services/productsService';
import HomeRedirect from './HomeRedirect';

jest.mock('../services/productsService');

const mockedFetchProducts = fetchProducts as jest.Mock;

function renderHome() {
  render(
    <MemoryRouter initialEntries={['/']}>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/products/:id" element={<div>Product page for prod-1</div>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('HomeRedirect', () => {
  beforeEach(() => {
    mockedFetchProducts.mockReset();
  });

  it('redirects to the first product once the list loads', async () => {
    mockedFetchProducts.mockResolvedValue([{ id: 'prod-1' }, { id: 'prod-2' }]);

    renderHome();

    await waitFor(() => expect(screen.getByText('Product page for prod-1')).toBeInTheDocument());
  });

  it('shows an error message when there are no products', async () => {
    mockedFetchProducts.mockResolvedValue([]);

    renderHome();

    await waitFor(() =>
      expect(screen.getByText(/no hay productos disponibles/i)).toBeInTheDocument(),
    );
  });

  it('shows an error message when the request fails', async () => {
    mockedFetchProducts.mockRejectedValue(new Error('network down'));

    renderHome();

    await waitFor(() =>
      expect(screen.getByText(/no se pudo cargar el catálogo/i)).toBeInTheDocument(),
    );
  });
});
