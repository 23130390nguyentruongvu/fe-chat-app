import type {MediaKind} from "../utils/mediaCryptoHelper.ts";

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024;

export interface UploadResult {
    url: string;
    mediaType: MediaKind;
    fileName: string;
    fileSize: number;
}

const detectMediaKind = (mimeType: string): MediaKind => {
    if (mimeType.startsWith("image/")) return "image";
    if (mimeType.startsWith("video/")) return "video";
    return "file";
};

export const uploadMediaToCloudinary = (
    file: File,
    onProgress?: (percent: number) => void,
): Promise<UploadResult> => {
    return new Promise((resolve, reject) => {
        const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined;
        const uploadPreset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined;

        if (!cloudName || !uploadPreset) {
            reject(new Error("Thiếu cấu hình Cloudinary trong file .env"));
            return;
        }

        if (file.size > MAX_FILE_SIZE_BYTES) {
            reject(new Error("Dung lượng tệp vượt quá giới hạn 10MB!"));
            return;
        }

        //Tạo form gửi lên Cloud
        const formData = new FormData();
        formData.append("file", file);
        formData.append("upload_preset", uploadPreset);

        const xmlHttpRequest = new XMLHttpRequest();
        xmlHttpRequest.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/auto/upload`);

        //lắng nghe quá trình upload diễn ra
        xmlHttpRequest.upload.onprogress = (event: ProgressEvent) => {
            //check neu trinh duyet biet do dai va onProgress co dinh nghia thi chay
            if (event.lengthComputable && onProgress) {
                const percent = (event.loaded / event.total) * 100;
                onProgress(percent);
            }
        }

        xmlHttpRequest.onload = () => {
            if (xmlHttpRequest.status >= 200 && xmlHttpRequest.status < 300) {
                try {
                    const data = xmlHttpRequest.responseText;
                    const response = JSON.parse(data);
                    resolve({
                        url: response.secure_url,
                        mediaType: detectMediaKind(file.type),
                        fileName: file.name,
                        fileSize: file.size,
                    });
                } catch {
                    reject(new Error("Lỗi đọc dữ liệu phản hồi từ Cloudinary"));
                }
            } else {
                reject(new Error(`Upload thất bại (Mã lỗi: ${xmlHttpRequest.status})`));
            }
        }

        xmlHttpRequest.onerror = () => {
            reject(new Error("Lỗi kết nối mạng khi tải tệp lên Cloudinary"));
        };

        xmlHttpRequest.send(formData);
    });
}