'use client';

import PhoneInput from 'react-phone-input-2';
import 'react-phone-input-2/lib/style.css';

interface DynamicPhoneFieldProps {
  value: string;
  onChange: (value: string) => void;
}

export default function DynamicPhoneField({ value, onChange }: DynamicPhoneFieldProps) {
  return (
    <PhoneInput
      country="in"
      value={value}
      onChange={(val) => onChange(val)}
      enableSearch
      disableSearchIcon={false}
      searchPlaceholder="Search country or code"
      preferredCountries={['in', 'us', 'gb', 'ae', 'sg']}
      countryCodeEditable={false}
      placeholder="98765 43210"
      inputProps={{
        id: 'cf-phone',
        name: 'phone',
        autoComplete: 'tel',
      }}
    />
  );
}
