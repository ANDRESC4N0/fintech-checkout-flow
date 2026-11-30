import { render, screen } from '@testing-library/react';
import CardBrandLogo from './CardBrandLogo';

describe('CardBrandLogo', () => {
  it('renders the VISA badge', () => {
    render(<CardBrandLogo brand="VISA" />);
    expect(screen.getByLabelText('Visa')).toBeInTheDocument();
  });

  it('renders the MASTERCARD badge', () => {
    render(<CardBrandLogo brand="MASTERCARD" />);
    expect(screen.getByLabelText('Mastercard')).toBeInTheDocument();
  });

  it('renders nothing for UNKNOWN', () => {
    const { container } = render(<CardBrandLogo brand="UNKNOWN" />);
    expect(container).toBeEmptyDOMElement();
  });
});
