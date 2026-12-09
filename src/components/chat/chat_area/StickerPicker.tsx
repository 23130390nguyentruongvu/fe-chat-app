import {useEffect, useState, type ChangeEvent} from "react";
import {fetchGiphyStickers} from "../../../services/giphyService.ts";
import type {StickerItem} from "../../../utils/stickerHelper.ts";
import styles from "./styles/ChatArea.module.scss";

interface StickerPickerProps {
    onSelectSticker: (sticker: StickerItem) => void;
}

export const StickerPicker = ({onSelectSticker}: StickerPickerProps) => {
    const [searchTerm, setSearchTerm] = useState("");
    const [stickers, setStickers] = useState<StickerItem[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [statusMessage, setStatusMessage] = useState("");

    useEffect(() => {
        const controller = new AbortController();
        const timer = setTimeout(() => {
            void fetchGiphyStickers(searchTerm, 18, controller.signal)
                .then((results) => {
                    if (results.length > 0) {
                        setStickers(results);
                        setStatusMessage("");
                        return;
                    }
                    setStickers([]);
                    setStatusMessage("Không tìm thấy sticker.");
                })
                .catch((error: unknown) => {
                    if (controller.signal.aborted) {
                        return;
                    }
                    setStickers([]);
                    const reason = error instanceof Error ? error.message : "Lỗi không xác định";
                    setStatusMessage(reason);
                })
                .finally(() => {
                    if (!controller.signal.aborted) {
                        setIsLoading(false);
                    }
                });
        }, 400);

        return () => {clearTimeout(timer);controller.abort();
        };
    }, [searchTerm]);

    const handleSearchChange = (event: ChangeEvent<HTMLInputElement>) => {
        setSearchTerm(event.target.value);
        setIsLoading(true);
        setStatusMessage("");
    };

    return (
        <div className={styles.stickerPopover} role="dialog" aria-label="Chọn sticker">
            <div className={styles.stickerSearchBox}>
                <i className="fa-solid fa-magnifying-glass" aria-hidden="true" />
                <input type="search"
                    placeholder="Tìm sticker..."
                    value={searchTerm}
                    onChange={handleSearchChange}
                    autoFocus
                />
                {searchTerm && (
                    <button
                        type="button"
                        className={styles.clearSearchBtn}
                        aria-label="Xóa nội dung tìm kiếm"
                        onClick={() => {setSearchTerm("");setIsLoading(true);setStatusMessage("");}}>
                        ×
                    </button>
                )}
            </div>

            {isLoading ? (
                <div className={styles.stickerLoading}>Đang tìm sticker...</div>
            ) : (
                <>
                    {statusMessage && (
                        <p className={styles.stickerStatus} role="status">{statusMessage}</p>
                    )}
                    <div className={styles.stickerGrid}>
                        {stickers.map((sticker) => (
                            <button key={sticker.id}
                                type="button"
                                className={styles.stickerButton}
                                title={sticker.name}
                                onClick={() => onSelectSticker(sticker)}>
                                <img src={sticker.url} alt={sticker.name} loading="lazy" />
                            </button>
                        ))}
                    </div>
                </>
            )}
            <a className={styles.stickerAttribution} href="https://giphy.com/" target="_blank" rel="noreferrer">
                Powered by GIPHY
            </a>
        </div>
    );
};
