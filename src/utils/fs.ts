import fs from "fs/promises";

async function pathExists(p: string): Promise<boolean> {
  try {
    await fs.access(p);
    return true;
  } catch {
    return false;
  }
}

export async function validateExecutablePath(
  exePath: string,
): Promise<boolean> {
  if (!exePath) return false;
  return await pathExists(exePath);
}
