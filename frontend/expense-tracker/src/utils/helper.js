import moment from "moment";

export const validEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+/;
  return regex.test(email);
};

export const getInitials = (name) => {
  if (!name) return "";

  const words = name.split(" ");
  let initials = "";

  for (let i = 0; i < Math.min(words.length, 2); i++) {
    initials += words[i][0];
  }

  return initials.toUpperCase();
};

export const addIndianThousandSeparator = (number) => {
  let [integer, decimal] = number.toString().split(".");
  let lastThree = integer.slice(-3);
  let otherNumbers = integer.slice(0, -3);

  if (otherNumbers !== "") {
    lastThree = "," + lastThree;
  }

  let formatted =
    otherNumbers.replace(/\B(?=(\d{2})+(?!\d))/g, ",") + lastThree;
  return decimal ? formatted + "." + decimal : formatted;
};

// --- OVO JE IZMENJENA FUNKCIJA (SABIRA ISTE KATEGORIJE) ---
export const prepareExpenseBarChartData = (data = []) => {
  // 1. Koristimo 'reduce' da grupisemo podatke po kategoriji
  const aggregatedData = data.reduce((acc, item) => {
    const category = item?.category;
    const amount = Number(item?.amount) || 0; // Osiguravamo da je broj

    // Ako kategorija već postoji u akumulatoru, dodajemo iznos
    if (acc[category]) {
      acc[category] += amount;
    } else {
      // Ako ne postoji, postavljamo početnu vrednost
      acc[category] = amount;
    }
    return acc;
  }, {});

  // 2. Pretvaramo objekat nazad u niz koji grafikon razume
  const chartData = Object.keys(aggregatedData).map((key) => ({
    category: key,
    amount: aggregatedData[key],
  }));

  return chartData;
};

export const prepareIncomeBarChartData = (data = []) => {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const chartData = sortedData.map((item) => ({
    month: moment(item?.date).format("Do MMM"),
    amount: item?.amount,
    source: item?.source,
  }));

  return chartData;
};

export const prepareExpenseLineChartData = (data = []) => {
  const sortedData = [...data].sort(
    (a, b) => new Date(a.date) - new Date(b.date)
  );

  const chartData = sortedData.map((item) => ({
    month: moment(item?.date).format("Do MMM"),
    amount: item?.amount,
    category: item?.category,
  }));

  return chartData;
};

// Funkcija za filtriranje transakcija po vremenu
export const filterTransactions = (transactions, range) => {
  if (!transactions || transactions.length === 0) return [];

  let dateLimit;

  switch (range) {
    case "today":
      dateLimit = moment().startOf("day"); // Od ponoći danas
      break;
    case "7":
      dateLimit = moment().subtract(7, "days");
      break;
    case "30":
      dateLimit = moment().subtract(30, "days");
      break;
    case "year":
      dateLimit = moment().subtract(1, "year");
      break;
    default:
      dateLimit = moment().subtract(30, "days"); // Default
      break;
  }

  return transactions.filter((item) => {
    // Vraća samo one koji su NAKON ili ISTO KAO limit
    return moment(item.date).isSameOrAfter(dateLimit);
  });
};
