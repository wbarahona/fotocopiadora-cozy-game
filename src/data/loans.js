// Préstamos from Banco Atlas (a parody, with its own original logo): ☰ → Préstamos. One loan at a
// time: pick the amount and how many days to pay, confirm, read (scroll) the contract and sign it;
// the money goes in at once. A daily installment comes out by itself at closing. Can't pay it:
// late fee, and it's added to the next day's. Paying it all off early costs nothing extra.
export const LOAN_AMOUNTS = [1000, 3000, 5000]
export const LOAN_TERMS = [7, 14, 21] // days to pay it back
export const INTEREST = 0.1 // flat, on the amount
export const LATE_FEE = 50 // each closing the installment couldn't be paid
export const CALL_DAYS = 3 // this many days behind: the bank calls
export const MIN_DAY = 3 // the shop must have a few days open
export const EARNINGS_DAYS = 5 // they lend up to about this many days of earnings
export const HISTORY_DAYS = 7 // days of earnings kept to work that out

export const loanTotal = (amount) => Math.round(amount * (1 + INTEREST))
export const dailyFor = (amount, days) => Math.ceil(loanTotal(amount) / days)

// The most they'll lend: nothing before MIN_DAY; then about EARNINGS_DAYS days of the average
// earnings (the last HISTORY_DAYS days, not counting what was spent on machines), at least the smallest amount.
export function loanLimit(day, history = []) {
  if (day < MIN_DAY) return 0
  if (!history.length) return LOAN_AMOUNTS[0]
  const average = history.reduce((a, b) => a + b, 0) / history.length
  return Math.max(LOAN_AMOUNTS[0], ...LOAN_AMOUNTS.filter((a) => a <= average * EARNINGS_DAYS))
}

export function newLoan(amount, days) {
  const total = loanTotal(amount)
  return { amount, days, total, daily: dailyFor(amount, days), owed: total, behind: 0, late: 0 }
}

// At closing: takes today's installment (plus what's behind) if the money's there.
// Returns { paid, fee, done, owed } (owed: what's left to pay) and changes the loan and shop.money.
export function payInstallment(shop) {
  const loan = shop.loan
  if (!loan) return null
  const today = Math.min(loan.daily, loan.owed - loan.behind)
  const due = loan.behind + today
  if (shop.money >= due) {
    shop.money -= due
    loan.owed -= due
    loan.behind = 0
    loan.late = 0
    const done = loan.owed <= 0
    if (done) shop.loan = null
    return { paid: due, fee: 0, done, owed: Math.max(0, loan.owed) }
  }
  loan.behind += today + LATE_FEE
  loan.owed += LATE_FEE
  loan.late++
  return { paid: 0, fee: LATE_FEE, done: false, owed: loan.owed }
}

// The bank calling about the installment (said by the clerk in the morning).
export const BANK_CALL = ['¡Ay! Me llamaron del banco por la cuota...', 'Otra vez el banco... ¡Tengo que pagar esa cuota!']
