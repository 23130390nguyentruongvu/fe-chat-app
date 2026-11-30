export function validateRegistrationPassword(password: string, confirmation: string): string | null {
    if (password !== confirmation) {
        return "Mật khẩu xác nhận không khớp.";
    }

    const isStrong = password.length >= 8
        && /[a-z]/.test(password)
        && /[A-Z]/.test(password)
        && /\d/.test(password)
        && /[^A-Za-z0-9\s]/.test(password);

    if (!isStrong) {
        return "Mật khẩu phải có ít nhất 8 ký tự, gồm chữ hoa, chữ thường, số và ký tự đặc biệt.";
    }

    return null;
}
