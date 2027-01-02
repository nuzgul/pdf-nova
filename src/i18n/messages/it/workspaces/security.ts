import type { DeepPartial } from '@/i18n/format';
import type { WorkspaceMessages } from '../../en/workspaces';

/** it: translate every '' — the English is in the comment above it (translator notes in ../../en/workspaces/security.ts). Missing or '' keys fall back to English. */
const security: DeepPartial<WorkspaceMessages['security']> = {
  passwords: {
    // Passwords
    title: 'Password',
    // Password to open
    open: 'Password di apertura',
    // Confirm password
    confirm: 'Conferma la password',
    // The passwords do not match.
    mismatch: 'Le password non corrispondono.',
    // Permissions password
    owner: 'Password delle autorizzazioni',
    // Permissions password (optional)
    ownerOptional: 'Password delle autorizzazioni (facoltativa)',
    // Needed to change or remove the restrictions. Must differ from the open password.
    ownerHint:
      'Necessaria per modificare o rimuovere le restrizioni. Deve essere diversa dalla password di apertura.',
    // We can’t recover a forgotten password — nothing is stored or sent anywhere.
    noRecovery:
      'Non possiamo recuperare una password dimenticata: nulla viene memorizzato né inviato da nessuna parte.',
    // Show password to open
    showOpen: 'Mostra la password di apertura',
    // Hide password to open
    hideOpen: 'Nascondi la password di apertura',
    // Show confirm password
    showConfirm: 'Mostra la conferma della password',
    // Hide confirm password
    hideConfirm: 'Nascondi la conferma della password',
    // Show permissions password
    showOwner: 'Mostra la password delle autorizzazioni',
    // Hide permissions password
    hideOwner: 'Nascondi la password delle autorizzazioni',
    // Show document password
    showDocument: 'Mostra la password del documento',
    // Hide document password
    hideDocument: 'Nascondi la password del documento',
    // Estimated strength
    strengthLabel: 'Robustezza stimata',
    // {label} (~{bits} bits)
    strengthValue: '{label} (~{bits} bit)',
    // Weak
    weak: 'Debole',
    // Fair
    fair: 'Discreta',
    // Strong
    strong: 'Forte',
    // Very strong
    veryStrong: 'Molto forte',
    // Password
    unlockTitle: 'Password',
    // Document password
    document: 'Password del documento',
    // This PDF opens freely but restricts some actions: enter its permissions (owner) password.
    ownerOnlyHint:
      'Questo PDF si apre liberamente ma limita alcune azioni: inserisci la sua password delle autorizzazioni (del proprietario).',
    // The password that opens the PDF, or its permissions (owner) password.
    documentHint:
      'La password che apre il PDF, oppure la sua password delle autorizzazioni (del proprietario).',
    // Only unlock files you are allowed to. Forgotten passwords can’t be recovered or guessed here.
    unlockNote:
      'Sblocca solo i file che sei autorizzato a sbloccare. Qui le password dimenticate non possono essere recuperate né indovinate.',
  },
  encryption: {
    // Encryption
    title: 'Cifratura',
    // AES-256 (PDF 2.0 standard). Opens in Adobe Acrobat X and later, browsers, and current PDF apps.
    protect:
      'AES-256 (standard PDF 2.0). Si apre in Adobe Acrobat X e versioni successive, nei browser e nelle app PDF attuali.',
    // Runs on this device with qpdf. The file and password never leave your browser.
    unlock:
      'Viene eseguita su questo dispositivo con qpdf. Il file e la password non lasciano mai il tuo browser.',
  },
  file: {
    // Choose a PDF
    choose: 'Scegli un PDF',
    // Preview
    previewTitle: 'Anteprima',
    // This PDF needs a password to open. It will be shown here once unlocked.
    previewNeedsPassword: 'Per aprire questo PDF serve una password. Verrà mostrato qui una volta sbloccato.',
    // Reading the file…
    reading: 'Lettura del file in corso…',
    // This PDF isn’t password-protected
    notProtectedTitle: 'Questo PDF non è protetto da password',
    // There is nothing to unlock.
    notProtectedBody: 'Non c’è nulla da sbloccare.',
    // Protect it instead
    protectInstead: 'Proteggilo invece',
    // This PDF could not be read.
    unreadable: 'Impossibile leggere questo PDF.',
  },
  office: {
    // Choose a PDF, Word or Excel file
    choose: 'Scegli un file PDF, Word o Excel',
    // AES-256, the encryption Microsoft Office uses. Opens with the password in Word, Excel and PowerPoint 2010 and later, and in LibreOffice.
    encryption:
      'AES-256, la cifratura usata da Microsoft Office. Si apre con la password in Word, Excel e PowerPoint 2010 e versioni successive, e in LibreOffice.',
    // Word, Excel and PowerPoint files are encrypted on this device. They have no preview here.
    noPreview:
      'I file Word, Excel e PowerPoint vengono cifrati su questo dispositivo. Qui non hanno un’anteprima.',
    // Printing and copying permissions exist for PDFs only. This file gets a password that is needed to open it.
    permissionsNote:
      'Le autorizzazioni di stampa e copia esistono solo per i PDF. Questo file riceve una password necessaria per aprirlo.',
    // Your file is protected
    protectedTitle: 'Il tuo file è protetto',
    // Word, Excel, PowerPoint and LibreOffice now ask for the password to open this file.
    protectedNote: 'Word, Excel, PowerPoint e LibreOffice ora chiedono la password per aprire questo file.',
    // This file could not be read as a Word, Excel or PowerPoint document.
    unreadable: 'Impossibile leggere questo file come documento Word, Excel o PowerPoint.',
    // This file is already password-protected or uses an old format (.doc, .xls, .ppt). Save it as .docx, .xlsx or .pptx first.
    legacy:
      'Questo file è già protetto da password o usa un vecchio formato (.doc, .xls, .ppt). Salvalo prima come .docx, .xlsx o .pptx.',
    // Office passwords can have at most 255 characters.
    passwordTooLong: 'Le password di Office possono avere al massimo 255 caratteri.',
  },
  actions: {
    // Encrypt & Download
    encrypt: 'Cifra e scarica',
    // Unlock & Download
    unlock: 'Sblocca e scarica',
  },
  steps: {
    // Enter a password to open the PDF.
    needPassword: 'Inserisci una password per aprire il PDF.',
    // Encrypting with AES-256…
    encrypting: 'Cifratura con AES-256 in corso…',
    // Checking the password and removing protection…
    unlocking: 'Verifica della password e rimozione della protezione in corso…',
    // AES-256 encrypted
    encryptedDetail: 'Cifrato con AES-256',
    // No password
    unlockedDetail: 'Nessuna password',
    // Your PDF is protected
    protectedTitle: 'Il tuo PDF è protetto',
    // Your PDF is unlocked
    unlockedTitle: 'Il tuo PDF è sbloccato',
    // Verified: the new file needs the password to open and has the permissions you chose.
    protectedVerified:
      'Verificato: il nuovo file richiede la password per essere aperto e ha le autorizzazioni che hai scelto.',
    // Verified: the new file opens without a password and has no restrictions.
    unlockedVerified: 'Verificato: il nuovo file si apre senza password e non ha restrizioni.',
  },
  permissions: {
    // Permissions
    title: 'Autorizzazioni',
    // Printing
    printing: 'Stampa',
    // Allowed
    allowed: 'Consentita',
    // Low quality
    lowQuality: 'Bassa qualità',
    // Blocked
    blocked: 'Bloccata',
    // Allow copying text and images
    allowCopying: 'Consenti la copia di testo e immagini',
    // Allow editing, forms and comments
    allowEditing: 'Consenti modifica, moduli e commenti',
    // Restrictions need a permissions password. Most PDF apps honour them, but they are not a substitute for the open password.
    restricted:
      'Le restrizioni richiedono una password delle autorizzazioni. La maggior parte delle app PDF le rispetta, ma non sostituiscono la password di apertura.',
    // No restrictions: anyone with the open password can print, copy and edit.
    unrestricted:
      'Nessuna restrizione: chiunque abbia la password di apertura può stampare, copiare e modificare.',
  },
  found: {
    // Protection found
    title: 'Protezione rilevata',
    // Reading the file…
    reading: 'Lettura del file in corso…',
    // Add a PDF to see how it is protected.
    addFile: 'Aggiungi un PDF per vedere come è protetto.',
    // Password to open
    passwordToOpen: 'Password di apertura',
    // Required
    required: 'Richiesta',
    // Not required
    notRequired: 'Non richiesta',
    // Encryption
    encryption: 'Cifratura',
    // Hidden until unlocked
    hidden: 'Nascosta fino allo sblocco',
    // RC4 (weak)
    rc4: 'RC4 (debole)',
    // Restrictions
    restrictions: 'Restrizioni',
    // Printing
    printing: 'Stampa',
    // Copying
    copying: 'Copia',
    // Editing
    editing: 'Modifica',
    // Hidden
    unknown: 'Nascosta',
    // Not encrypted.
    notEncrypted: 'Non cifrato.',
  },
  failures: {
    // This file could not be read as a PDF. Try Repair PDF first.
    unreadable: 'Impossibile leggere questo file come PDF. Prova prima Ripara PDF.',
    // Enter a password.
    enterPassword: 'Inserisci una password.',
    // To restrict printing, copying or editing, set a permissions password that differs from the open password.
    ownerPasswordNeeded:
      'Per limitare stampa, copia o modifica, imposta una password delle autorizzazioni diversa dalla password di apertura.',
    // This PDF is already password-protected. Unlock it first, then protect it again.
    alreadyEncrypted: 'Questo PDF è già protetto da password. Sbloccalo prima, poi proteggilo di nuovo.',
    // This PDF could not be encrypted. Try Repair PDF first.
    encryptFailed: 'Impossibile cifrare questo PDF. Prova prima Ripara PDF.',
    // The protected file could not be verified, so it was not saved.
    protectedNotVerified: 'Non è stato possibile verificare il file protetto, quindi non è stato salvato.',
    // This PDF isn’t password-protected, so there is nothing to unlock.
    notEncrypted: 'Questo PDF non è protetto da password, quindi non c’è nulla da sbloccare.',
    // That password is not correct.
    wrongPassword: 'Questa password non è corretta.',
    // Enter the permissions (owner) password to remove the restrictions.
    enterOwnerPassword:
      'Inserisci la password delle autorizzazioni (del proprietario) per rimuovere le restrizioni.',
    // That password opens the PDF, but its author also restricted printing, copying or editing. Enter the permissions (owner) password to remove all protection.
    userPasswordRestricted:
      'Questa password apre il PDF, ma il suo autore ha anche limitato stampa, copia o modifica. Inserisci la password delle autorizzazioni (del proprietario) per rimuovere tutta la protezione.',
    // This PDF opens without a password, but its author restricted printing, copying or editing. Enter the permissions (owner) password to remove the restrictions.
    opensRestricted:
      'Questo PDF si apre senza password, ma il suo autore ne ha limitato la stampa, la copia o la modifica. Inserisci la password delle autorizzazioni (del proprietario) per rimuovere le restrizioni.',
    // This PDF could not be decrypted. It may be damaged.
    decryptFailed: 'Impossibile decifrare questo PDF. Potrebbe essere danneggiato.',
    // The unlocked file could not be verified, so it was not saved.
    unlockedNotVerified: 'Non è stato possibile verificare il file sbloccato, quindi non è stato salvato.',
    // The encryption engine stopped unexpectedly.
    engineStopped: 'Il motore di cifratura si è arrestato in modo imprevisto.',
    // The encryption engine stopped responding. Please try again.
    engineNotResponding: 'Il motore di cifratura ha smesso di rispondere. Riprova.',
    // The encryption engine could not start. Check your connection and try again.
    engineNotStarted: 'Impossibile avviare il motore di cifratura. Controlla la connessione e riprova.',
  },
};

export default security;
