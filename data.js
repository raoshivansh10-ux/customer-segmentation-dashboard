// data.js
const generateCustomerData = (numCustomers = 200) => {
  const data = [];
  const regions = ['North', 'South', 'East', 'West'];
  const genders = ['Male', 'Female', 'Other'];

  // Define 4 natural cluster centers to make the K-Means interesting
  const clusters = [
    { name: 'High Income, High Spend', income: [80, 150], spend: [70, 100], freq: [20, 50], recency: [1, 30] },
    { name: 'Low Income, High Spend', income: [20, 50], spend: [60, 100], freq: [15, 40], recency: [5, 45] },
    { name: 'High Income, Low Spend', income: [70, 140], spend: [10, 40], freq: [2, 15], recency: [30, 180] },
    { name: 'Low Income, Low Spend', income: [15, 45], spend: [5, 45], freq: [1, 10], recency: [60, 365] },
  ];

  for (let i = 0; i < numCustomers; i++) {
    // Pick a cluster bias
    const cluster = clusters[Math.floor(Math.random() * clusters.length)];

    // Add some noise (15% chance to be completely random instead of following cluster)
    const isRandom = Math.random() < 0.15;

    const income = isRandom ? randomInt(15, 150) : randomInt(cluster.income[0], cluster.income[1]);
    const spendingScore = isRandom ? randomInt(1, 100) : randomInt(cluster.spend[0], cluster.spend[1]);
    const purchaseFrequency = isRandom ? randomInt(1, 50) : randomInt(cluster.freq[0], cluster.freq[1]);
    const recency = isRandom ? randomInt(1, 365) : randomInt(cluster.recency[0], cluster.recency[1]);

    data.push({
      id: `CUST-${String(i + 1).padStart(4, '0')}`,
      age: randomInt(18, 75),
      gender: genders[Math.floor(Math.random() * genders.length)],
      region: regions[Math.floor(Math.random() * regions.length)],
      income: income, // in thousands (k$)
      spendingScore: spendingScore, // 1-100
      purchaseFrequency: purchaseFrequency, // purchases per year
      recency: recency // days since last purchase
    });
  }

  return data;
};

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;

// Export for module usage if needed, or attach to window for simple browser use
window.CustomerData = generateCustomerData();
