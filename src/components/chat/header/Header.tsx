import styles from "./Header.module.scss";
import {useRef, useState} from "react";
import {AvatarCropModal} from "../../common/AvatarCropModal.tsx";

interface HeaderProps {
    appName?: string;
    username?: string | null;
    isOnline?: boolean;
    isLoggingOut?: boolean;
    logoutLabel?: string;
    onLogout?: () => void;
    avatarUrl?: string | null;
    onAvatarUpdated?: (avatarUrl: string) => void;
}

export default function Header({
    appName = "APP CHAT",
    username,
    isOnline = true,
    isLoggingOut = false,
    logoutLabel = "Đăng xuất",
    onLogout,
    onAvatarUpdated,
    avatarUrl
}: HeaderProps) {
    const fileInputRef = useRef<HTMLInputElement | null>(null);
    const [cropImageSrc, setCropImageSrc] = useState<string | null>(null);

    const handleCloseCropModal = () => {
        if (cropImageSrc) {
            URL.revokeObjectURL(cropImageSrc);
        }
        setCropImageSrc(null);
    };

    return (
        <header className={styles.header}>
            <div className={styles.headerContent}>
                <div className={styles.brandGroup}>
                    <h1 className={styles.brand}>{appName}</h1>
                    <span className={`${styles.status} ${isOnline ? styles.statusOnline : styles.statusOffline}`}>
                        <span className={styles.statusDot} aria-hidden="true" />
                        {isOnline ? "Trực tuyến" : "Ngoại tuyến"}
                    </span>
                </div>

                <div className={styles.accountGroup}>
                    <span className={styles.account}>
                        <div
                            className={styles.avatarWrapper}
                            title={username ? "Đổi ảnh đại diện" : undefined}
                            onClick={() => {
                                if (username) fileInputRef.current?.click();}}>
                            {avatarUrl
                                ? (<img
                                    src={avatarUrl}
                                    alt={username || "avatar"}
                                    className={styles.avatarImg}/>)
                                : (<span className={styles.accountIcon} aria-hidden="true">
                                        <svg viewBox="0 0 24 24" role="img">
                                            <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm0 2c-4.42 0-8 2.24-8 5v1h16v-1c0-2.76-3.58-5-8-5Z" />
                                        </svg>
                                    </span>)
                            }

                            {username && (
                                <div className={styles.avatarOverlay} aria-hidden="true">
                                    <i className="fa-solid fa-camera" />
                                </div>
                            )}

                            <input
                                ref={fileInputRef}
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    if (cropImageSrc) {
                                        URL.revokeObjectURL(cropImageSrc);
                                    }
                                    setCropImageSrc(URL.createObjectURL(file));
                                    e.target.value = "";
                                }}/>
                        </div>

                        <span className={styles.username}>{username || "Khách"}</span>
                    </span>
                    <button className={styles.logoutButton} type="button" onClick={onLogout} disabled={isLoggingOut}>
                        <svg viewBox="0 0 24 24" aria-hidden="true">
                            <path d="M10 5H5v14h5v-2H7V7h3V5Zm6.59 3.59L15.17 10H20v2h-4.83l1.42 1.41L15.17 14.83 11.34 11l3.83-3.83 1.42 1.42Z" />
                        </svg>
                        {isLoggingOut ? "Đang đăng xuất..." : logoutLabel}
                    </button>
                </div>
            </div>

            <AvatarCropModal
                isOpen={Boolean(cropImageSrc)}
                imageSrc={cropImageSrc}
                username={username ?? ""}
                type={0}
                onClose={handleCloseCropModal}
                onUploaded={(newUrl) => onAvatarUpdated?.(newUrl)}
            />
        </header>
    );
}
