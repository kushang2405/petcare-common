import { fetchConfig, saveConfig } from './api';
import { DEFAULT_LETTERHEAD, type LetterheadSettings } from './certificate-templates';

export const LETTERHEAD_CONFIG_KEY = 'certificate-letterhead';

export async function fetchLetterhead(): Promise<LetterheadSettings> {
  const saved = await fetchConfig<Partial<LetterheadSettings>>(LETTERHEAD_CONFIG_KEY);
  const merged = { ...DEFAULT_LETTERHEAD, ...saved };
  if (/new life pet hospital/i.test(merged.clinicName)) merged.clinicName = DEFAULT_LETTERHEAD.clinicName;
  if (/newlifepethospital/i.test(merged.email)) merged.email = DEFAULT_LETTERHEAD.email;
  if (/Opp\. Amisha hotel/i.test(merged.address)) merged.address = DEFAULT_LETTERHEAD.address;
  if (/9586852475|84888\s*20880/.test(merged.phone)) merged.phone = DEFAULT_LETTERHEAD.phone;
  if (/arshi\s*(k\.?\s*)?vala/i.test(merged.doctorName)) merged.doctorName = DEFAULT_LETTERHEAD.doctorName;
  return merged;
}

export function saveLetterhead(letterhead: LetterheadSettings): Promise<LetterheadSettings> {
  return saveConfig<LetterheadSettings>(LETTERHEAD_CONFIG_KEY, letterhead);
}
