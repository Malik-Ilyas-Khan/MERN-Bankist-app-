export const formatCurrency = (value) => {
  const num = Number(value || 0);
  const sign = num < 0 ? '-' : '';
  return `${sign}${Math.abs(num).toFixed(2)}$`;
};

export const formatDateTime = (dateString) => {
  if (!dateString) return new Date().toLocaleString('en-GB');
  const date = new Date(dateString);
  return date.toLocaleString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};