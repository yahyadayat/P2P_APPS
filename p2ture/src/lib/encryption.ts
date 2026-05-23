import CryptoJS from "crypto-js";

// AES-256 Encryption untuk pesan teks
// Key akan di-derive dari shared secret antara 2 user
const APP_ENCRYPTION_KEY =
  process.env.JWT_ACCESS_SECRET || "fallback-key-change-this";

export function encryptMessage(plaintext: string, roomKey?: string): string {
  const key = roomKey || APP_ENCRYPTION_KEY;
  const encrypted = CryptoJS.AES.encrypt(plaintext, key);
  return encrypted.toString();
}

export function decryptMessage(ciphertext: string, roomKey?: string): string {
  try {
    const key = roomKey || APP_ENCRYPTION_KEY;
    const decrypted = CryptoJS.AES.decrypt(ciphertext, key);
    return decrypted.toString(CryptoJS.enc.Utf8);
  } catch {
    return "[Pesan tidak dapat didekripsi]";
  }
}

// Generate room key unik untuk setiap percakapan
export function generateRoomKey(userId1: string, userId2: string): string {
  // Sort agar key konsisten regardless of who initiated
  const sorted = [userId1, userId2].sort();
  return CryptoJS.SHA256(sorted.join(":") + APP_ENCRYPTION_KEY).toString();
}

export function generateGroupRoomKey(groupId: string): string {
  return CryptoJS.SHA256(groupId + APP_ENCRYPTION_KEY).toString();
}
