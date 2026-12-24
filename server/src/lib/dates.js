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

const toText = (date) => format(date, 'yyyy-MM-dd');

export const plusDays = (day, count) => toText(addDays(parseISO(day), count));
export const plusWeeks = (day, count) => toText(addWeeks(parseISO(day), count));
export const plusMonths = (day, count) => toText(addMonths(parseISO(day), count));
export const weekStart = (day) => toText(startOfWeek(parseISO(day), { weekStartsOn: 1 }));
export const monthStart = (day) => toText(startOfMonth(parseISO(day)));

/** 0 for Sunday to 6 for Saturday. */
export const weekday = (day) => parseISO(day).getDay();
