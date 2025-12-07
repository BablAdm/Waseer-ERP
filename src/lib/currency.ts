export const formatSAR = (amount: number): string => {
  return `${amount.toLocaleString('en-SA')} SAR`;
};

export const formatSARShort = (amount: number): string => {
  if (amount >= 1000000) {
    return `${(amount / 1000000).toFixed(1)}M SAR`;
  }
  if (amount >= 1000) {
    return `${(amount / 1000).toFixed(1)}K SAR`;
  }
  return `${amount.toLocaleString('en-SA')} SAR`;
};
