// All monetary inputs and outputs are integer cents.
function calculate(bill, rate, preferred, direction) {
  const baseTip = Math.floor((bill * rate + 50) / 100);
  const subtotal = bill + baseTip;
  const cents = subtotal % 100;
  const up = direction === 'up';

  // Cent choices are endings within this dollar, independent of the displayed rounded total.
  const endings = [25, 50, 75].filter(value => !bill || (up ? value >= cents : value <= cents));
  const available = [0, ...endings, 100];
  const nearest = up ? endings[0] : endings.at(-1);
  const selected = available.includes(preferred) ? preferred : (nearest ?? 100);

  // Calculate each option once so previews and the final receipt agree.
  const wholeDollar = subtotal - cents;
  const totals = { 0: subtotal, 100: wholeDollar + (up && cents ? 100 : 0) };
  for (const ending of endings) totals[ending] = wholeDollar + ending;

  const belowBill = rate > 0 && totals[selected] < bill;
  for (const value of available) {
    totals[value] = bill && rate ? Math.max(bill, totals[value]) : bill;
  }
  const total = totals[selected];
  const tip = total - bill;
  // Round the actual rate to hundredths of a percent before formatting.
  const actual = bill ? Math.floor((tip * 10000 + bill / 2) / bill) / 100 : null;
  return { baseTip, subtotal, available, selected, totals, tip, total, actual, belowBill };
}

// Classic scripts work on file URLs. Expose the same function to Node tests.
if (typeof module !== 'undefined') module.exports = { calculate };
