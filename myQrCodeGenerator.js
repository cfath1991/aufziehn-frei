const qrApi = "https://api.qrserver.com/v1/create-qr-code/?size=150x150&data="

async function generate(link, ctx) {
    console.log("generate...");

    const url = qrApi + link;

    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = "anonymous";

        img.onload = () => {
            try {
                ctx.drawImage(img, 0, 0);
                resolve();
            } catch (err) {
                reject(new Error(`(importQRCode) Failed to draw image: ${err.message}`));
            }
        };

        img.onerror = () => {
            reject(new Error(`(importQRCode) Failed to load image from URL: ${url}`));
        };

        img.src = url;
    });
}