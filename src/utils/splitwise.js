/**
 * Minimized debt settlement algorithm (Splitwise-style).
 * Given a map of balances { uid: net }, returns the fewest transactions.
 * Positive balance = owed money; negative = owes money.
 */
export function minimizeDebts(balances) {
  const creditors = []
  const debtors = []

  for (const [uid, balance] of Object.entries(balances)) {
    const b = Math.round(balance)
    if (b > 0) creditors.push({ uid, amount: b })
    else if (b < 0) debtors.push({ uid, amount: -b })
  }

  creditors.sort((a, b) => b.amount - a.amount)
  debtors.sort((a, b) => b.amount - a.amount)

  const transactions = []
  let i = 0, j = 0

  while (i < debtors.length && j < creditors.length) {
    const debtor = debtors[i]
    const creditor = creditors[j]
    const amount = Math.min(debtor.amount, creditor.amount)

    if (amount > 0) {
      transactions.push({
        from: debtor.uid,
        to: creditor.uid,
        amount,
      })
    }

    debtor.amount -= amount
    creditor.amount -= amount

    if (debtor.amount === 0) i++
    if (creditor.amount === 0) j++
  }

  return transactions
}

/**
 * Compute net balance per person from a list of expenses.
 * Returns { uid: netBalance } — positive means others owe them.
 */
export function computeBalances(expenses, userIds) {
  const balances = {}
  userIds.forEach((uid) => (balances[uid] = 0))

  for (const exp of expenses) {
    const { paidByUserId, amountCop, splitBetween } = exp
    if (!splitBetween || splitBetween.length === 0) continue
    const share = amountCop / splitBetween.length

    // Person who paid gets credit
    if (balances[paidByUserId] !== undefined) {
      balances[paidByUserId] += amountCop
    }

    // Each person in split owes their share
    for (const uid of splitBetween) {
      if (balances[uid] !== undefined) {
        balances[uid] -= share
      }
    }
  }

  return balances
}
