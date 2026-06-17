export function createAgoraUid(firebaseUid) {
  let hash = 0;

  for (let i = 0; i < firebaseUid.length; i += 1) {
    hash = (hash << 5) - hash + firebaseUid.charCodeAt(i);
    hash |= 0;
  }

  return Math.abs(hash);
}