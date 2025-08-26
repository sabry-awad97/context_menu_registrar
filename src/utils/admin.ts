import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

export async function isAdmin(): Promise<boolean> {
  try {
    await execAsync("net session");
    return true;
  } catch {
    return false;
  }
}
