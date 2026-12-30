import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatMinutes(minutes: number, locale: string): string {
  if (locale === 'ar') return `${minutes} د`;
  return `${minutes} min`;
}
