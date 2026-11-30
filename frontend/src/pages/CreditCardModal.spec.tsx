import { render, screen, fireEvent } from '@testing-library/react';
import CreditCardModal from './CreditCardModal';

function fillValidForm() {
  fireEvent.change(screen.getByLabelText(/número de tarjeta/i), {
    target: { value: '4242424242424242' },
  });
  fireEvent.change(screen.getByLabelText(/expiración/i), { target: { value: '1230' } });
  fireEvent.change(screen.getByLabelText(/cvv/i), { target: { value: '123' } });
  fireEvent.change(screen.getByLabelText(/nombre del titular/i), {
    target: { value: 'Juana Pérez' },
  });
  fireEvent.change(screen.getByLabelText(/^nombre completo$/i), {
    target: { value: 'Juana Pérez' },
  });
  fireEvent.change(screen.getByLabelText(/^email$/i), {
    target: { value: 'juana@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/^dirección$/i), {
    target: { value: 'Calle 123 # 45-67' },
  });
  fireEvent.change(screen.getByLabelText(/^ciudad$/i), { target: { value: 'Bogotá' } });
}

describe('CreditCardModal', () => {
  it('shows the detected card brand as the user types a VISA number', () => {
    render(<CreditCardModal isSubmitting={false} submitError={null} onSubmit={jest.fn()} />);
    fireEvent.change(screen.getByLabelText(/número de tarjeta/i), {
      target: { value: '4242424242424242' },
    });
    expect(screen.getByLabelText('Visa')).toBeInTheDocument();
  });

  it('formats the card number in groups of 4 as the user types', () => {
    render(<CreditCardModal isSubmitting={false} submitError={null} onSubmit={jest.fn()} />);
    const input = screen.getByLabelText(/número de tarjeta/i);
    fireEvent.change(input, { target: { value: '4242424242424242' } });
    expect(input).toHaveValue('4242 4242 4242 4242');
  });

  it('shows validation errors and does not submit when the form is invalid', () => {
    const onSubmit = jest.fn();
    render(<CreditCardModal isSubmitting={false} submitError={null} onSubmit={onSubmit} />);

    fireEvent.click(screen.getByRole('button', { name: /continuar/i }));

    expect(screen.getByText(/número de tarjeta inválido/i)).toBeInTheDocument();
    expect(screen.getByText(/cvv debe tener 3 o 4 dígitos/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('rejects an expired card even if the Luhn check passes', () => {
    const onSubmit = jest.fn();
    render(<CreditCardModal isSubmitting={false} submitError={null} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByLabelText(/número de tarjeta/i), {
      target: { value: '4242424242424242' },
    });
    fireEvent.change(screen.getByLabelText(/expiración/i), { target: { value: '0120' } });
    fireEvent.click(screen.getByRole('button', { name: /continuar/i }));

    expect(screen.getByText(/fecha inválida o vencida/i)).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('submits parsed card and shipping data when everything is valid', () => {
    const onSubmit = jest.fn();
    render(<CreditCardModal isSubmitting={false} submitError={null} onSubmit={onSubmit} />);

    fillValidForm();
    fireEvent.click(screen.getByRole('button', { name: /continuar/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      card: {
        number: '4242424242424242',
        cvc: '123',
        expMonth: '12',
        expYear: '30',
        cardHolder: 'Juana Pérez',
      },
      shipping: {
        fullName: 'Juana Pérez',
        email: 'juana@example.com',
        phone: undefined,
        address: 'Calle 123 # 45-67',
        city: 'Bogotá',
        department: undefined,
      },
    });
  });

  it('includes the optional phone when provided', () => {
    const onSubmit = jest.fn();
    render(<CreditCardModal isSubmitting={false} submitError={null} onSubmit={onSubmit} />);

    fillValidForm();
    fireEvent.change(screen.getByLabelText(/teléfono/i), {
      target: { value: '+573001234567' },
    });
    fireEvent.click(screen.getByRole('button', { name: /continuar/i }));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        shipping: expect.objectContaining({ phone: '+573001234567' }),
      }),
    );
  });

  it('disables the submit button and shows a submitting label while in flight', () => {
    render(<CreditCardModal isSubmitting={true} submitError={null} onSubmit={jest.fn()} />);
    expect(screen.getByRole('button', { name: /guardando/i })).toBeDisabled();
  });

  it('shows the submit error message when present', () => {
    render(
      <CreditCardModal
        isSubmitting={false}
        submitError="correo ya registrado"
        onSubmit={jest.fn()}
      />,
    );
    expect(screen.getByText('correo ya registrado')).toBeInTheDocument();
  });
});
