import { httpClient } from './httpClient';
import { upsertCustomer } from './customersService';

jest.mock('./httpClient', () => ({
  httpClient: { post: jest.fn() },
}));

const mockedPost = httpClient.post as jest.Mock;

describe('customersService', () => {
  beforeEach(() => {
    mockedPost.mockReset();
  });

  it('posts to /customers and returns the customer with id', async () => {
    const shipping = {
      fullName: 'Juana Pérez',
      email: 'juana@example.com',
      address: 'Calle 123',
      city: 'Bogotá',
    };
    mockedPost.mockResolvedValue({ data: { id: 'cust-1', ...shipping } });

    const result = await upsertCustomer(shipping);

    expect(mockedPost).toHaveBeenCalledWith('/customers', shipping);
    expect(result).toEqual({ id: 'cust-1', ...shipping });
  });
});
