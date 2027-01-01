import { Label, Meter } from "@heroui/react";
import { checkPassword } from "@shared/passwordStrength";

/** Goes under the input of a new password. The server checks the same rules. */
export default function PasswordStrength({ password, username }: { password: string; username?: string }) {
    if (!password) return null;
    const { strength, error } = checkPassword(password, username);
    const level = error ? 'Weak' : strength < 80 ? 'Good' : 'Strong';
    return (
        <div className="flex flex-col gap-2">
            <Meter size="sm" value={strength} color={error ? 'danger' : strength < 80 ? 'warning' : 'success'}>
                <Label className="text-sm">Password strength</Label>
                <span className="text-sm">{level}</span>
                <Meter.Track><Meter.Fill /></Meter.Track>
            </Meter>
            {error && <p role="status" className="text-sm text-destructive-inline">{error}</p>}
        </div>
    );
}
