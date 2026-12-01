import { httpClient } from './httpClient';
import { processPayment } from './paymentsService';

jest.mock('./httpClient', () => ({
  httpClient: { post: jest.fn() },
}));

const mockedPost = httpClient.post as jest.Mock;

describe('paymentsService', () => {
  beforeEach(() => {
    mockedPost.mockReset();
  });

  it('posts to /payments and returns the transaction result', async () => {
    const payload = {
      customerId: 'cust-1',
      productId: 'prod-1',
      quantity: 2,
      cardToken: 'tok_123',
      cardLastFour: '4242',
      cardBrand: 'VISA',
    };
    const response = { transactionId: 'txn-1', status: 'APPROVED', deliveryId: 'deliv-1' };
    mockedPost.mockResolvedValue({ data: response });

    const result = await processPayment(payload);

    expect(mockedPost).toHaveBeenCalledWith('/payments', payload);
    expect(result).toEqual(response);
  });
});
