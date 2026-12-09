export const STICKER_MESSAGE_PREFIX = "[STICKER]:";

export interface StickerItem {
    id: string;
    name: string;
    url: string;
}

export const createStickerMessage = (sticker: StickerItem): string =>
    `${STICKER_MESSAGE_PREFIX}${encodeURIComponent(JSON.stringify(sticker))}`;

export const parseStickerMessage = (message: string): StickerItem | null => {
    if (!message.startsWith(STICKER_MESSAGE_PREFIX)) {
        return null;
    }

    try {
        const parsed: unknown = JSON.parse(decodeURIComponent(message.slice(STICKER_MESSAGE_PREFIX.length)),);
        if (typeof parsed !== "object"
            || parsed === null
            || !("id" in parsed)
            || !("name" in parsed)
            || !("url" in parsed)
            || typeof parsed.id !== "string"
            || typeof parsed.name !== "string"
            || typeof parsed.url !== "string"
            || (!parsed.url.startsWith("https://") && !parsed.url.startsWith("data:image/svg+xml,"))
        ) {
            return null;
        }
        return {id: parsed.id, name: parsed.name, url: parsed.url,};
    } catch {
        return null;
    }
};
