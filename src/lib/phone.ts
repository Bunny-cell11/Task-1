
export function normalizeCanadianPhone(phone: string): string | null {
  // Remove spaces, brackets, hyphens and other symbols
  const digits = phone.replace(/\D/g, "");

  let nationalNumber = digits;

  // Remove country code 1 if it is included
  if (digits.length === 11 && digits.startsWith("1")) {
    nationalNumber = digits.slice(1);
  }

  // A Canadian phone number must have 10 digits
  if (nationalNumber.length !== 10) {
    return null;
  }

  // Area code and exchange code cannot start with 0 or 1
  if (
    nationalNumber[0] < "2" ||
    nationalNumber[3] < "2"
  ) {
    return null;
  }

  // Return the standardized number
  return `+1${nationalNumber}`;
}
