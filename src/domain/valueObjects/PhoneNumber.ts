export class PhoneNumber {
  private readonly value: string

  constructor(raw: string) {
    this.value = raw.replace(/\s/g, '')
  }

  toString(): string {
    return this.value
  }

  isValid(): boolean {
    return /^\+?[1-9]\d{7,14}$/.test(this.value)
  }
}
