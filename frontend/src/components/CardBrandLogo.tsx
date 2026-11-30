import type { CardBrand } from '../utils/cardBrand';
import styles from './CardBrandLogo.module.css';

export interface CardBrandLogoProps {
  brand: CardBrand;
}

export function CardBrandLogo({ brand }: CardBrandLogoProps) {
  if (brand === 'VISA') {
    return (
      <span className={styles.visa} aria-label="Visa">
        VISA
      </span>
    );
  }

  if (brand === 'MASTERCARD') {
    return (
      <span className={styles.mastercard} aria-label="Mastercard">
        <span className={styles.circleRed} />
        <span className={styles.circleYellow} />
      </span>
    );
  }

  return null;
}

export default CardBrandLogo;
