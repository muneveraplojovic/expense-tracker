import React, { createContext, useState, useContext, useEffect } from 'react';

const CurrencyContext = createContext();

export const CurrencyProvider = ({ children }) => {
  // Čitamo iz memorije ili stavljamo RSD kao default
  const [currency, setCurrency] = useState(() => {
    return localStorage.getItem('appCurrency') || 'RSD';
  });

  // Fiksni srednji kursevi (u odnosu na Dinar)
  const rates = {
    RSD: 1,      // Baza
    EUR: 117.2,  // 1 EUR = 117.2 RSD
    USD: 108.5   // 1 USD = 108.5 RSD
  };

  useEffect(() => {
    localStorage.setItem('appCurrency', currency);
  }, [currency]);

  // Glavna funkcija za konverziju i formatiranje
  const formatAmount = (amount) => {
    const value = Number(amount);
    if (isNaN(value)) return "0";

    const convertedValue = value / rates[currency];

    // Formatiranje broja (npr. 1.200,50)
    const formatted = new Intl.NumberFormat('sr-RS', {
      minimumFractionDigits: 0,
      maximumFractionDigits: 2,
    }).format(convertedValue);

    // Dodavanje simbola
    const symbols = {
      RSD: 'RSD',
      EUR: '€',
      USD: '$'
    };

    return `${symbols[currency]} ${formatted}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatAmount }}>
      {children}
    </CurrencyContext.Provider>
  );
};

export const useCurrency = () => useContext(CurrencyContext);