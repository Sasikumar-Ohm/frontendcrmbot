export class DateRange {
  readonly from: string
  readonly to: string

  constructor(from: string, to: string) {
    if (from > to) throw new Error('DateRange: from must be before or equal to to')
    this.from = from
    this.to = to
  }

  isValid(): boolean {
    return this.from <= this.to
  }

  toParams() {
    return { from: this.from, to: this.to }
  }
}
