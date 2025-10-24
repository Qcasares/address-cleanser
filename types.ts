
export interface FormattedAddress {
  streetAddress1: string;
  streetAddress2?: string;
  city: string;
  stateOrProvince: string;
  postalCode: string;
  country: string;
}

export interface AddressSuggestion {
    displayAddress: string;
    formattedAddress: FormattedAddress;
}