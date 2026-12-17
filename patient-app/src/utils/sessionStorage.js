import * as FileSystem from 'expo-file-system';

const SESSION_FILE = FileSystem.documentDirectory ? `${FileSystem.documentDirectory}carebridge_session.json` : null;

export async function loadSession() {
  if (!SESSION_FILE) return null;
  try {
    const info = await FileSystem.getInfoAsync(SESSION_FILE);
    if (!info.exists) return null;
    const raw = await FileSystem.readAsStringAsync(SESSION_FILE);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export async function saveSession(session) {
  if (!SESSION_FILE) return;
  try {
    await FileSystem.writeAsStringAsync(SESSION_FILE, JSON.stringify(session));
  } catch {
    // Ignore storage write errors in restricted environments
  }
}

export async function clearSession() {
  if (!SESSION_FILE) return;
  try {
    const info = await FileSystem.getInfoAsync(SESSION_FILE);
    if (info.exists) {
      await FileSystem.deleteAsync(SESSION_FILE, { idempotent: true });
    }
  } catch {
    // Ignore storage delete errors
  }
}

