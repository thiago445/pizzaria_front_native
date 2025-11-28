import React from 'react';
import AppNavigator from './src/navigation/AppNavigator';
import { CartProvider } from './src/contexts/CartContext'; // Adicione esta importação

export default function App() {
  return (
    <CartProvider>
      <AppNavigator />
    </CartProvider>
  );
}