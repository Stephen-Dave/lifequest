import {
  addDays,
  addMonths,
  addWeeks,
  format,
  parseISO,
  startOfMonth,
  startOfWeek,
} from 'date-fns';
import { z } from 'zod';

// Calendar days travel as YYYY-MM-DD text, which also sorts and compares correctly.
export const calendarDate = z.iso.date('Enter a valid date.');

export const calendarMonth = z
  .string('Enter a valid month.')
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Enter a valid month.');

const toText = (date) => format(date, 'yyyy-MM-dd');

export const plusDays = (day, count) => toText(addDays(parseISO(day), count));
export const plusWeeks = (day, count) => toText(addWeeks(parseISO(day), count));
export const plusMonths = (day, count) => toText(addMonths(parseISO(day), count));
export const weekStart = (day) => toText(startOfWeek(parseISO(day), { weekStartsOn: 1 }));
export const monthStart = (day) => toText(startOfMonth(parseISO(day)));

/** 0 for Sunday to 6 for Saturday. */
export const weekday = (day) => parseISO(day).getDay();

/** Every month from one to another, both included, as YYYY-MM. */
export function monthsBetween(from, to) {
  const toNumber = (month) => Number(month.slice(0, 4)) * 12 + Number(month.slice(5)) - 1;
  const first = toNumber(from);
  return Array.from({ length: Math.max(0, toNumber(to) - first + 1) }, (_, i) => {
    const year = Math.floor((first + i) / 12);
    const month = ((first + i) % 12) + 1;
    return `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;
  });
}

/** Every day from one to another, both included. */
export function daysBetween(from, to) {
  const days = [];
  for (let day = from; day <= to; day = plusDays(day, 1)) days.push(day);
  return days;
}
