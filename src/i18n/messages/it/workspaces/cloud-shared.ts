import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-shared.ts). Missing or '' keys fall back to English. */
const cloudShared: DeepPartial<WorkspaceMessages['cloud-shared']> = {
  upload: {
    // This tool runs on our server: your file is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    file: 'Questo strumento viene eseguito sul nostro server: il tuo file viene inviato tramite una connessione cifrata, elaborato e restituito a te. PDF NOVA non lo conserva una volta terminata la richiesta.',
    // This tool runs on our server: your PDF is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    pdf: 'Questo strumento viene eseguito sul nostro server: il tuo PDF viene inviato tramite una connessione cifrata, elaborato e restituito a te. PDF NOVA non lo conserva una volta terminata la richiesta.',
    // Privacy details
    privacy: 'Dettagli sulla privacy',
  },
  upgrade: {
    // See plans
    seePlans: 'Vedi i piani',
    // Sign in
    signIn: 'Accedi',
    // This tool is part of the {plan} plan.
    required: 'Questo strumento fa parte del piano {plan}.',
  },
  allowance: {
    // AI allowance: {percent}% used this month · renews on {date}
    used: 'Assegnazione IA: {percent}% usata questo mese · si rinnova il {date}',
    // This month’s AI allowance is used up · renews on {date}
    usedUp: 'L’assegnazione IA di questo mese è esaurita · si rinnova il {date}',
  },
  // {size} • uploaded only when you start
  fileSummary: '{size} • caricato solo quando avvii l’operazione',
  rejected: {
    // This file type is not supported by this tool.
    type: 'Questo tipo di file non è supportato da questo strumento.',
    // Files up to {max} MB are supported. Compress or split the file first, then try again.
    size: 'Sono supportati file fino a {max} MB. Comprimi o dividi prima il file, poi riprova.',
  },
  // Checksum computed on this device for the file you received.
  checksumNote: 'Checksum calcolato su questo dispositivo per il file che hai ricevuto.',
};

export default cloudShared;
