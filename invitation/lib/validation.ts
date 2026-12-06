import { z } from 'zod';
const name = z.string().trim().min(2, 'Bạn cho mình biết tên nhé.').max(80);
export const rsvpSchema = z.object({ id: z.string().uuid(), name, contact: z.string().trim().max(120).default(''), attending: z.enum(['yes', 'no']), guests: z.number().int().min(1).max(5), note: z.string().trim().max(500).default(''), website: z.string().max(0).optional() });
export const wishSchema = z.object({ id: z.string().uuid(), name, message: z.string().trim().min(5, 'Lời chúc cần ít nhất 5 ký tự.').max(1000), website: z.string().max(0).optional() });
export type Entry = { id: string; kind: 'rsvp' | 'wish' | 'invite'; createdAt: string; name: string; contact: string; attending: string; guests: number; message: string; approved: boolean };
