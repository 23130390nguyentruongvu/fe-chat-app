import {
    collection,
    doc,
    documentId,
    getDoc,
    getDocs,
    query,
    serverTimestamp,
    setDoc,
    where,
} from "firebase/firestore";
import {db} from "./config/firebaseConfig.ts";

const COLLECTION_AVATAR = "user_avatars";

//save hoac update url anh user
export const saveUserAvatar = async (username: string, avatarUrl: string): Promise<void> => {
    const cleanName = username.trim();
    if (!cleanName) return;

    const docRef = doc(db, COLLECTION_AVATAR, cleanName);
    await setDoc(
        docRef,
        {
            avatarUrl,
            updatedAt: serverTimestamp(),
        },
        { merge: true }
    );
};

export const getUserAvatar = async (username: string): Promise<string | null> => {
    const cleanName = username.trim();
    if (!cleanName) return null;

    try {
        const docRef = doc(db, COLLECTION_AVATAR, cleanName);
        const snap = await getDoc(docRef);
        if (snap.exists()) {
            const data = snap.data();
            return typeof data.avatarUrl === "string" ? data.avatarUrl : null;
        }
        return null;
    } catch {
        return null;
    }
};

//lay ds cac avatars nguoi dung theo usernames
export const getAvatarsByUsernames = async (
    usernames: string[]
): Promise<Record<string, string>> => {
    const uniqueNames = Array.from(
        new Set(usernames.map((u) => u.trim()).filter((u) => u.length > 0))
    );

    if (uniqueNames.length === 0) return {};

    //check thuat toan in
    const CHUNK_SIZE = 30;
    const chunks: string[][] = [];
    for (let i = 0; i < uniqueNames.length; i += CHUNK_SIZE) {
        chunks.push(uniqueNames.slice(i, i + CHUNK_SIZE));
    }

    const avatarMap: Record<string, string> = {};

    try {
        const snapshots = await Promise.all(
            chunks.map((chunk) => {
                const q = query(
                    collection(db, COLLECTION_AVATAR),
                    where(documentId(), "in", chunk)
                );
                return getDocs(q);
            })
        );

        snapshots.forEach((querySnap) => {
            querySnap.forEach((docSnap) => {
                const data = docSnap.data();
                if (typeof data.avatarUrl === "string" && data.avatarUrl) {
                    avatarMap[docSnap.id] = data.avatarUrl;
                }
            });
        });
    } catch (error) {
        console.error("Lỗi tải danh sách avatar từ Firestore:", error);
    }

    return avatarMap;
};