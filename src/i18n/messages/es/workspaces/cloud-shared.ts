import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** es: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/cloud-shared.ts). Missing or '' keys fall back to English. */
const cloudShared: DeepPartial<WorkspaceMessages['cloud-shared']> = {
  upload: {
    // This tool runs on our server: your file is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    file: 'Esta herramienta se ejecuta en nuestro servidor: su archivo se envía mediante una conexión cifrada, se procesa y se le devuelve. PDF NOVA no lo conserva una vez terminada la solicitud.',
    // This tool runs on our server: your PDF is sent over an encrypted connection, processed, and returned to you. PDF NOVA does not keep it after the request.
    pdf: 'Esta herramienta se ejecuta en nuestro servidor: su PDF se envía mediante una conexión cifrada, se procesa y se le devuelve. PDF NOVA no lo conserva una vez terminada la solicitud.',
    // Privacy details
    privacy: 'Detalles de privacidad',
  },
  upgrade: {
    // See plans
    seePlans: 'Ver los planes',
    // Sign in
    signIn: 'Iniciar sesión',
    // This tool is part of the {plan} plan.
    required: 'Esta herramienta forma parte del plan {plan}.',
  },
  allowance: {
    // AI allowance: {percent}% used this month · renews on {date}
    used: 'Asignación de IA: {percent} % usado este mes · se renueva el {date}',
    // This month’s AI allowance is used up · renews on {date}
    usedUp: 'La asignación de IA de este mes se ha agotado · se renueva el {date}',
  },
  // {size} • uploaded only when you start
  fileSummary: '{size} • solo se sube cuando usted empieza',
  rejected: {
    // This file type is not supported by this tool.
    type: 'Esta herramienta no admite este tipo de archivo.',
    // Files up to {max} MB are supported. Compress or split the file first, then try again.
    size: 'Se admiten archivos de hasta {max} MB. Comprime o divide primero el archivo y vuelve a intentarlo.',
  },
  // Checksum computed on this device for the file you received.
  checksumNote: 'Suma de comprobación calculada en este dispositivo para el archivo que ha recibido.',
};

export default cloudShared;
