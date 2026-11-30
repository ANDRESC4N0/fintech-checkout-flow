import { httpClient } from './httpClient';
import { fetchTransactionById } from './transactionsService';

jest.mock('./httpClient', () => ({
  httpClient: { get: jest.fn() },
}));

const mockedGet = httpClient.get as jest.Mock;

describe('transactionsService', () => {
  beforeEach(() => {
    mockedGet.mockReset();
  });

  it('fetches GET /transactions/:id and returns the transaction', async () => {
    mockedGet.mockResolvedValue({ data: { id: 'txn-1', status: 'APPROVED' } });

    const result = await fetchTransactionById('txn-1');

    expect(mockedGet).toHaveBeenCalledWith('/transactions/txn-1');
    expect(result).toEqual({ id: 'txn-1', status: 'APPROVED' });
  });
});
