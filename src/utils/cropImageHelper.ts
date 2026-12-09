export interface PixelCropArea {
    x: number;
    y: number;
    width: number;
    height: number;
}

//tao element hinh anh tu url cloudinary
const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image();
        image.addEventListener("load", () => resolve(image));
        image.addEventListener("error", (error) => reject(error));
        image.setAttribute("crossOrigin", "anonymous");
        image.src = url;
    });

//chuyen don vi goc tu DO -> Radian
const getRadianAngle = (degreeValue: number) => (degreeValue * Math.PI) / 180;

const rotateSize = (width: number, height: number, rotation: number) => {
    const rotRad = getRadianAngle(rotation);
    return {
        width:
            Math.abs(Math.cos(rotRad) * width) + Math.abs(Math.sin(rotRad) * height),
        height:
            Math.abs(Math.sin(rotRad) * width) + Math.abs(Math.cos(rotRad) * height),
    };
};

export const getCroppedAvatarFile = async (
    imageSrc: string,
    pixelCrop: PixelCropArea,
    rotation = 0,
    fileName = "avatar.jpg"
): Promise<File> => {
    const image = await createImage(imageSrc);
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    if (!ctx) {
        throw new Error("Trình duyệt không hỗ trợ xử lý Canvas");
    }

    const rotRad = getRadianAngle(rotation);
    const { width: bBoxWidth, height: bBoxHeight } = rotateSize(
        image.width,
        image.height,
        rotation
    );

    canvas.width = bBoxWidth;
    canvas.height = bBoxHeight;

    ctx.translate(bBoxWidth / 2, bBoxHeight / 2);
    ctx.rotate(rotRad);
    ctx.translate(-image.width / 2, -image.height / 2);
    ctx.drawImage(image, 0, 0);

    const croppedCanvas = document.createElement("canvas");
    const croppedCtx = croppedCanvas.getContext("2d");

    if (!croppedCtx) {
        throw new Error("Không thể khởi tạo Canvas cắt ảnh");
    }

    const targetSize = Math.min(512, Math.max(pixelCrop.width, pixelCrop.height));
    croppedCanvas.width = targetSize;
    croppedCanvas.height = targetSize;

    croppedCtx.drawImage(
        canvas,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        targetSize,
        targetSize
    );

    return new Promise((resolve, reject) => {
        croppedCanvas.toBlob(
            (blob) => {
                if (!blob) {
                    reject(new Error("Xuất tệp ảnh thất bại"));
                    return;
                }
                resolve(new File([blob], fileName, { type: "image/jpeg" }));
            },
            "image/jpeg",
            0.9
        );
    });
};