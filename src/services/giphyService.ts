import type {StickerItem} from "../utils/stickerHelper.ts";

const GIPHY_STICKERS_URL = "https://api.giphy.com/v1/stickers";

interface GiphyImageVariant {
    url?: string;
}

interface GiphySticker {
    id: string;
    title?: string;
    images?: {
        fixed_width_small?: GiphyImageVariant;
        fixed_width?: GiphyImageVariant;
        original?: GiphyImageVariant;
    };
}

interface GiphyResponse {
    data?: GiphySticker[];
}

export const fetchGiphyStickers = async (
    query: string,
    limit = 18,
    signal?: AbortSignal,
): Promise<StickerItem[]> => {
    const apiKey = import.meta.env.VITE_GIPHY_API_KEY as string | undefined;
    if (!apiKey?.trim()) {
        throw new Error("Thiếu VITE_GIPHY_API_KEY");
    }

    const trimmedQuery = query.trim();
    const endpoint = trimmedQuery ? "search" : "trending";
    const params = new URLSearchParams({
        api_key: apiKey,
        limit: String(limit),
        rating: "g",
    });
    if (trimmedQuery) {
        params.set("q", trimmedQuery);
    }

    const response = await fetch(`${GIPHY_STICKERS_URL}/${endpoint}?${params}`, {signal});
    if (!response.ok) {
        throw new Error("Không thể tải sticker");
    }

    const json = await response.json() as GiphyResponse;
    const rawStickers = Array.isArray(json.data) ? json.data : [];

    return rawStickers
        .map((sticker) => ({
            id: sticker.id,
            name: sticker.title || "Sticker",
            url: sticker.images?.fixed_width?.url
                || sticker.images?.fixed_width_small?.url
                || sticker.images?.original?.url
                || "",
        }))
        .filter((sticker) => Boolean(sticker.url));
};
