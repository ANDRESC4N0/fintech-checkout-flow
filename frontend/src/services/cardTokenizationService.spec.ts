import axios from 'axios';
import { tokenizeCard } from './cardTokenizationService';

jest.mock('axios', () => ({
  create: jest.fn(() => ({ post: jest.fn() })),
}));

const mockedPost = (axios.create as jest.Mock).mock.results[0].value.post as jest.Mock;

const card = {
  number: '4242424242424242',
  cvc: '123',
  expMonth: '12',
  expYear: '29',
  cardHolder: 'Juana Pérez',
};

describe('cardTokenizationService', () => {
  beforeEach(() => {
    mockedPost.mockReset();
  });

  it('posts the card directly to the gateway with the public key and maps the token', async () => {
    mockedPost.mockResolvedValue({
      data: { data: { id: 'tok_123', brand: 'VISA', last_four: '4242' } },
    });

    const result = await tokenizeCard(card);

    expect(mockedPost).toHaveBeenCalledWith(
      '/tokens/cards',
      {
        number: '4242424242424242',
        cvc: '123',
        exp_month: '12',
        exp_year: '29',
        card_holder: 'Juana Pérez',
      },
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: expect.any(String) }),
      }),
    );
    expect(result).toEqual({ token: 'tok_123', lastFour: '4242', brand: 'VISA' });
  });

  it('falls back to UNKNOWN for brands outside VISA/MASTERCARD', async () => {
    mockedPost.mockResolvedValue({
      data: { data: { id: 'tok_456', brand: 'AMEX', last_four: '1234' } },
    });

    const result = await tokenizeCard(card);

    expect(result.brand).toBe('UNKNOWN');
  });
});
