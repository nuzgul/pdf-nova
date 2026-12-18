import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** de: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-shared.ts). Missing or '' keys fall back to English. */
const cloudShared: DeepPartial<WorkspaceMessages['cloud-shared']> = {
  upload: {
    // This tool runs on our server: your file is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    file: 'Dieses Werkzeug läuft auf unserem Server: Ihre Datei wird über eine verschlüsselte Verbindung gesendet, verarbeitet und an Sie zurückgegeben. PDF NOVA speichert sie nach der Anfrage nicht.',
    // This tool runs on our server: your PDF is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    pdf: 'Dieses Werkzeug läuft auf unserem Server: Ihr PDF wird über eine verschlüsselte Verbindung gesendet, verarbeitet und an Sie zurückgegeben. PDF NOVA speichert es nach der Anfrage nicht.',
    // Privacy details
    privacy: 'Details zum Datenschutz',
  },
  upgrade: {
    // See plans
    seePlans: 'Tarife ansehen',
    // Sign in
    signIn: 'Anmelden',
    // This tool is part of the {plan} plan.
    required: 'Dieses Werkzeug gehört zum Tarif {plan}.',
  },
  allowance: {
    // AI allowance: {percent}% used this month · renews on {date}
    used: 'KI-Kontingent: {percent} % in diesem Monat genutzt · erneuert sich am {date}',
    // This month’s AI allowance is used up · renews on {date}
    usedUp: 'Das KI-Kontingent dieses Monats ist aufgebraucht · erneuert sich am {date}',
  },
  // {size} • uploaded only when you start
  fileSummary: '{size} • wird erst beim Start hochgeladen',
  rejected: {
    // This file type is not supported by this tool.
    type: 'Dieser Dateityp wird von diesem Werkzeug nicht unterstützt.',
    // Files up to {max} MB are supported. Compress or split the file first, then try again.
    size: 'Dateien bis {max} MB werden unterstützt. Komprimiere oder teile die Datei zuerst und versuche es dann erneut.',
  },
  // Checksum computed on this device for the file you received.
  checksumNote: 'Prüfsumme auf diesem Gerät für die erhaltene Datei berechnet.',
};

export default cloudShared;
