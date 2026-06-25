export class Money {
  readonly amount: number
  readonly currency: string

  constructor(amount: number, currency = 'INR') {
    this.amount = amount
    this.currency = currency
  }

  add(other: Money): Money {
    return new Money(this.amount + other.amount, this.currency)
  }

  format(): string {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency', currency: this.currency, minimumFractionDigits: 0,
    }).format(this.amount)
  }

  static zero(): Money {
    return new Money(0)
  }
}
