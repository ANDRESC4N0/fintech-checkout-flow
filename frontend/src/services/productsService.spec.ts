import { httpClient } from './httpClient';
import { fetchProducts, fetchProductById } from './productsService';

jest.mock('./httpClient', () => ({
  httpClient: { get: jest.fn() },
}));

const mockedGet = httpClient.get as jest.Mock;

describe('productsService', () => {
  beforeEach(() => {
    mockedGet.mockReset();
  });

  it('fetchProducts calls GET /products and returns the list', async () => {
    mockedGet.mockResolvedValue({ data: [{ id: 'prod-1' }] });

    const result = await fetchProducts();

    expect(mockedGet).toHaveBeenCalledWith('/products');
    expect(result).toEqual([{ id: 'prod-1' }]);
  });

  it('fetchProductById calls GET /products/:id and returns the product', async () => {
    mockedGet.mockResolvedValue({ data: { id: 'prod-1' } });

    const result = await fetchProductById('prod-1');

    expect(mockedGet).toHaveBeenCalledWith('/products/prod-1');
    expect(result).toEqual({ id: 'prod-1' });
  });
});
