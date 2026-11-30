import { BrowserRouter, Route, Routes } from 'react-router-dom';
import HomeRedirect from './pages/HomeRedirect';
import ProductPage from './pages/ProductPage';
import { useSessionRecovery } from './hooks/useSessionRecovery';
import './App.css';

function App() {
  useSessionRecovery();

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route path="/products/:id" element={<ProductPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
