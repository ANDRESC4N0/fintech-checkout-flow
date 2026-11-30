import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { fetchProducts } from '../services/productsService';

export function HomeRedirect() {
  const [productId, setProductId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchProducts()
      .then((products) => {
        if (products.length > 0) {
          setProductId(products[0].id);
        } else {
          setError('No hay productos disponibles');
        }
      })
      .catch(() => setError('No se pudo cargar el catálogo'));
  }, []);

  if (error) {
    return <div className="page-status page-status--error">{error}</div>;
  }

  if (!productId) {
    return <div className="page-status">Cargando...</div>;
  }

  return <Navigate to={`/products/${productId}`} replace />;
}

export default HomeRedirect;
