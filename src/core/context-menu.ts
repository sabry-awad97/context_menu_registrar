import { logger } from "utils/logger";
import { Registry } from "winreg-ts";

type RegistryEntry = {
  key: string;
  values: [string, string][];
};

async function setRegistryEntries(entries: RegistryEntry[]) {
  for (const { key, values } of entries) {
    const reg = new Registry({ hive: Registry.HKCR, key });
    for (const [name, value] of values) {
      await new Promise<void>((resolve, reject) => {
        reg.set(name, Registry.REG_SZ, value, (err) => {
          if (err) {
            logger.error(`✘ Failed to set: ${key} -> ${name} = ${value}`);
            reject(err);
          } else {
            logger.info(`✔ Set: ${key} -> ${name} = ${value}`);
            resolve();
          }
        });
      });
    }
  }
}

async function deleteRegistryKeys(keys: string[]) {
  for (const key of keys) {
    const reg = new Registry({ hive: Registry.HKCR, key });
    await new Promise<void>((resolve) => {
      reg.destroy((err) => {
        if (err) {
          logger.warn(`✘ Could not delete: ${key} (${err.message})`);
        } else {
          logger.info(`✔ Deleted key: ${key}`);
        }
        resolve();
      });
    });
  }
}

export async function addContextMenu(exePath: string, displayName: string) {
  const keyName = displayName.replace(/[^a-zA-Z0-9]/g, "");
  const entries: RegistryEntry[] = [
    {
      key: `\\Directory\\Background\\shell\\${keyName}`,
      values: [
        ["", displayName],
        ["Icon", `"${exePath}"`],
      ],
    },
    {
      key: `\\Directory\\Background\\shell\\${keyName}\\command`,
      values: [["", `"${exePath}" "%V"`]],
    },
    {
      key: `\\Directory\\shell\\${keyName}`,
      values: [
        ["", displayName],
        ["Icon", `"${exePath}"`],
      ],
    },
    {
      key: `\\Directory\\shell\\${keyName}\\command`,
      values: [["", `"${exePath}" "%1"`]],
    },
  ];

  await setRegistryEntries(entries);
}

export async function removeContextMenu(displayName: string) {
  const keyName = displayName.replace(/[^a-zA-Z0-9]/g, "");
  const keys = [
    `\\Directory\\Background\\shell\\${keyName}\\command`,
    `\\Directory\\Background\\shell\\${keyName}`,
    `\\Directory\\shell\\${keyName}\\command`,
    `\\Directory\\shell\\${keyName}`,
  ];

  await deleteRegistryKeys(keys);
}
