const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const { del, put } = require("@vercel/blob");
const { avatarDirectory } = require("./uploadPaths");

const extensions = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
};

const isVercelBlobUrl = (value) => {
    try {
        const url = new URL(value);
        return (
            url.protocol === "https:" &&
            url.hostname.endsWith(".public.blob.vercel-storage.com")
        );
    } catch {
        return false;
    }
};

const saveAvatar = async (file) => {
    const extension = extensions[file.mimetype];

    if (!extension) {
        throw new Error("Unsupported avatar image type.");
    }

    const filename = `${crypto.randomUUID()}${extension}`;

    if (process.env.VERCEL) {
        if (!process.env.BLOB_STORE_ID && !process.env.BLOB_READ_WRITE_TOKEN) {
            throw new Error(
                "Avatar storage is not configured. Connect a Vercel Blob store to this project.",
            );
        }

        const blob = await put(`avatars/${filename}`, file.buffer, {
            access: "public",
            addRandomSuffix: false,
            contentType: file.mimetype,
        });

        return blob.url;
    }

    await fs.promises.mkdir(avatarDirectory, { recursive: true });
    await fs.promises.writeFile(path.join(avatarDirectory, filename), file.buffer);

    return `/uploads/avatars/${filename}`;
};

const removeAvatar = async (avatarUrl) => {
    if (!avatarUrl) {
        return;
    }

    try {
        if (avatarUrl.startsWith("/uploads/avatars/")) {
            const filename = path.basename(avatarUrl);
            await fs.promises.unlink(path.join(avatarDirectory, filename));
        } else if (isVercelBlobUrl(avatarUrl)) {
            await del(avatarUrl);
        }
    } catch (error) {
        if (error.code !== "ENOENT") {
            console.error("Avatar removal error:", error.message);
        }
    }
};

module.exports = { removeAvatar, saveAvatar };
