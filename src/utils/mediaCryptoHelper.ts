import CryptoJS from "crypto-js";

export const MEDIA_ENC_PREFIX = "[MEDIA_ENC]:";

export type MediaKind = "image" | "video" | "file";

export interface EncryptedMediaPayload {
    mediaType: MediaKind;
    url: string;
    fileName: string;
    fileSize: number;
}

const getSecretKey = (): string => {
    const key = import.meta.env.VITE_MEDIA_SECRET_KEY as string | undefined;
    if (!key) {
        throw new Error("Thiếu VITE_MEDIA_SECRET_KEY trong file .env");
    }
    return key;
};

export const encryptMediaPayload = (payload: EncryptedMediaPayload): string => {
    const jsonStr = JSON.stringify(payload);
    const cipherText = CryptoJS.AES.encrypt(jsonStr, getSecretKey()).toString();
    return `${MEDIA_ENC_PREFIX}${cipherText}`;
};

export const decryptMediaPayload = (mes?: string): EncryptedMediaPayload | null => {
    if (!mes || !mes.startsWith(MEDIA_ENC_PREFIX)) return null;

    try {
        const cipherText = mes.slice(MEDIA_ENC_PREFIX.length);
        const bytes = CryptoJS.AES.decrypt(cipherText, getSecretKey());
        const decryptedStr = bytes.toString(CryptoJS.enc.Utf8);

        if (!decryptedStr) return null;

        const parsed = JSON.parse(decryptedStr) as EncryptedMediaPayload;
        if (parsed.url && parsed.mediaType && parsed.fileName) {
            return parsed;
        }
        return null;
    } catch {
        return null;
    }
};

export const formatFileSize = (bytes: number): string => {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
};