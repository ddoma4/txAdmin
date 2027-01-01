import { expect, suite, it } from 'vitest';
import { checkPassword } from '@shared/passwordStrength';

suite('checkPassword', () => {
    it.each([
        '', 'asdasd', 'asd123', 'asdasdasdasd', 'asd123asd123', 'qwertz123456', 'qwertyuiop', 'Password123!', 'P@ssw0rd2024', 'aaaaaaaaaaaaaaaa',
        '1234567890123', 'Jelszó12345', 'admin-admin-admin', 'abcabcabcabcabc', 'ytrewq654321', 'yxcvbnmasdfgh', 'x'.repeat(129),
    ])('should refuse %s', (password) => {
        expect(checkPassword(password).error).toBeTruthy();
    });
    it.each(['V1StGXR8_Z5jdHi6B-myT', 'korte zebra lampa', 'kT9!mvQ2xr', 'Hideg-Ablak-83'])('should accept %s', (password) => {
        expect(checkPassword(password).error).toBeUndefined();
    });
    it('should refuse the name of the admin', () => {
        expect(checkPassword('Tabarra_2024!', 'tabarra').error).toBeTruthy();
    });
});
