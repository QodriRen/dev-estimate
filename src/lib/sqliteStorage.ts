import {
  readTextFile,
  writeTextFile,
  createDir,
  BaseDirectory,
} from "@tauri-apps/api/fs";
import type { StateStorage } from "zustand/middleware";

const STORAGE_FILE = "storage.json";
const DIR = BaseDirectory.App;

let cache: Record<string, string> = {};
let loaded = false;

async function readAll(): Promise<Record<string, string>> {
  if (loaded) return cache;
  try {
    const text = await readTextFile(STORAGE_FILE, { dir: DIR });
    cache = JSON.parse(text);
  } catch {
    cache = {};
  }
  loaded = true;
  return cache;
}

async function writeAll(data: Record<string, string>): Promise<void> {
  cache = data;
  try {
    await createDir(".", { dir: DIR, recursive: true });
  } catch {}
  await writeTextFile(STORAGE_FILE, JSON.stringify(data), { dir: DIR });
}

export const sqliteStorage: StateStorage = {
  async getItem(name: string): Promise<string | null> {
    const store = await readAll();

    if (name in store) return store[name];

    // Migrasi otomatis dari localStorage (hanya sekali)
    const legacy = localStorage.getItem(name);
    if (legacy) {
      store[name] = legacy;
      await writeAll(store);
      localStorage.removeItem(name);
      return legacy;
    }

    return null;
  },

  async setItem(name: string, value: string): Promise<void> {
    const store = await readAll();
    store[name] = value;
    await writeAll(store);
  },

  async removeItem(name: string): Promise<void> {
    const store = await readAll();
    delete store[name];
    await writeAll(store);
  },
};
