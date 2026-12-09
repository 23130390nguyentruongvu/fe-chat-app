import {useCallback, useState} from "react";
import Cropper, {type Area} from "react-easy-crop";

import styles from "../common/styles/AvatarCropModal.module.scss";
import {getCroppedAvatarFile, type PixelCropArea} from "../../utils/cropImageHelper.ts";
import {uploadMediaToCloudinary} from "../../services/cloudinaryService.ts";
import {saveUserAvatar} from "../../services/firebaseService.ts";
import {getAvatarKey} from "../../slices/home/sidebarSlice.ts";

export interface AvatarCropModalProps {
    isOpen: boolean;
    imageSrc: string | null;
    username: string;
    onClose: () => void;
    onUploaded: (avatarUrl: string) => void;
    type: 0 | 1;
}

export const AvatarCropModal = ({
                                    isOpen, imageSrc, username, onClose, onUploaded, type
                                }: AvatarCropModalProps) => {
    const [crop, setCrop] = useState({x: 0, y: 0});
    const [zoom, setZoom] = useState(1);
    const [rotation, setRotation] = useState(0);
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<PixelCropArea | null>(null);

    const [isSaving, setIsSaving] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    const onCropComplete = useCallback((_: Area, croppedPixels: Area) => {
        setCroppedAreaPixels(croppedPixels);
    }, []);

    if (!isOpen || !imageSrc) return null;

    const handleSave = async () => {
        if (!croppedAreaPixels || !username) return;

        setIsSaving(true);
        setUploadProgress(0);

        try {
            const croppedFile = await getCroppedAvatarFile(
                imageSrc,
                croppedAreaPixels,
                rotation,
                `avatar_${username}_${Date.now()}.jpg`
            );

            //goi ham upload anh len cloudinary
            const uploadResult = await uploadMediaToCloudinary(croppedFile, (percent) => {
                setUploadProgress(percent);
            });

            //luu url vao collection firestore
            await saveUserAvatar(getAvatarKey(username, type), uploadResult.url);

            onUploaded(uploadResult.url);
            onClose();
        } catch (error) {
            const msg = error instanceof Error ? error.message : "Cập nhật ảnh đại diện thất bại";
            alert(msg);
        } finally {
            setIsSaving(false);
            setUploadProgress(0);
        }
    };

    return (
        <div className={styles.backdrop}>
            <div className={styles.modal}>
                <div className={styles.header}>
                    <h3>Cập nhật ảnh đại diện</h3>
                    <button
                        type="button"
                        className={styles.closeBtn}
                        disabled={isSaving}
                        onClick={onClose}>
                        ×
                    </button>
                </div>

                <div className={styles.cropContainer}>
                    <Cropper
                        image={imageSrc}
                        crop={crop}
                        zoom={zoom}
                        rotation={rotation}
                        aspect={1}
                        cropShape="round"
                        showGrid={false}
                        onCropChange={setCrop}
                        onZoomChange={setZoom}
                        onRotationChange={setRotation}
                        onCropComplete={onCropComplete}/>
                </div>

                <div className={styles.controls}>
                    <label className={styles.sliderRow}>
                        <span>Thu phóng</span>
                        <input
                            type="range"
                            min={1}
                            max={3}
                            step={0.05}
                            value={zoom}
                            disabled={isSaving}
                            onChange={(e) => setZoom(Number(e.target.value))}/>
                    </label>

                    <label className={styles.sliderRow}>
                        <span>Xoay ảnh</span>
                        <input
                            type="range"
                            min={0}
                            max={360}
                            step={1}
                            value={rotation}
                            disabled={isSaving}
                            onChange={(e) => setRotation(Number(e.target.value))}/>
                    </label>
                </div>

                {isSaving && (
                    <div className={styles.progressWrapper}>
                        <span>
                            {uploadProgress < 100
                                ? `Đang tải ảnh lên... ${uploadProgress}%`
                                : "Đang lưu thông tin..."}
                        </span>
                        <div className={styles.progressTrack}>
                            <div
                                className={styles.progressFill}
                                style={{width: `${uploadProgress}%`}}
                            />
                        </div>
                    </div>
                )}

                <div className={styles.footer}>
                    <button
                        type="button"
                        className={styles.cancelBtn}
                        disabled={isSaving}
                        onClick={onClose}>
                        Hủy
                    </button>
                    <button
                        type="button"
                        className={styles.saveBtn}
                        disabled={isSaving}
                        onClick={handleSave}>
                        {isSaving ? "Đang lưu..." : "Lưu ảnh đại diện"}
                    </button>
                </div>
            </div>
        </div>
    );
};