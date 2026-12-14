import { describe, expect, it } from 'vitest';
import { cifraBackup, decifraBackup, eBackupCifrato } from './backupCrypto';

const haWebCrypto = typeof crypto !== 'undefined' && !!crypto.subtle;

describe('backupCrypto', () => {
  it('eBackupCifrato riconosce il formato', () => {
    expect(eBackupCifrato('{"tipo":"finpcoach-backup-cifrato","data":"x"}')).toBe(true);
    expect(eBackupCifrato('{"version":"1.1"}', 'backup.finpbackup')).toBe(true);
    expect(eBackupCifrato('{"version":"1.1"}', 'backup.json')).toBe(false);
    expect(eBackupCifrato('non-json')).toBe(false);
  });

  it.skipIf(!haWebCrypto)('cifra e decifra con la stessa password', async () => {
    const plain = JSON.stringify({ version: '1.1', atleti: [] });
    const cifrato = await cifraBackup(plain, 'password-segreta-123');
    expect(eBackupCifrato(cifrato)).toBe(true);
    // Il ciphertext non contiene il plaintext.
    expect(cifrato).not.toContain('atleti');
    const out = await decifraBackup(cifrato, 'password-segreta-123');
    expect(out).toBe(plain);
  });

  it.skipIf(!haWebCrypto)('password sbagliata -> errore', async () => {
    const cifrato = await cifraBackup('{}', 'giusta');
    await expect(decifraBackup(cifrato, 'sbagliata')).rejects.toThrow();
  });

  it.skipIf(!haWebCrypto)('roundtrip con dati oltre la dimensione del blocco base64', async () => {
    // Ogni chunk base64 deve restare allineato ai gruppi di 3 byte: con un
    // chunk non multiplo di 3 il padding '=' finiva in mezzo alla stringa e
    // il file esportato non era più decifrabile (bug trovato sul dispositivo).
    const plain = JSON.stringify({ padding: 'x'.repeat(300_000), atleti: [1, 2, 3] });
    const cifrato = await cifraBackup(plain, 'qa-test-2026');
    expect(await decifraBackup(cifrato, 'qa-test-2026')).toBe(plain);
  }, 60000);
});
