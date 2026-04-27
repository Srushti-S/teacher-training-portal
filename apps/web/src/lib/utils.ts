import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function maskEmail(email: string) {
  return email.replace(/(.{2}).+(@.+)/, '$1***$2');
}

export function maskPhone(phone: string) {
  return phone.replace(/(\d{2})\d{6}(\d{2})/, '$1******$2');
}
