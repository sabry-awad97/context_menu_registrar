import { Command } from "commander";
import { addContextMenu, removeContextMenu } from "../core/context-menu";
import { isAdmin } from "../utils/admin";
import { validateExecutablePath } from "../utils/fs";
import { logger } from "../utils/logger";
import {
  cliOptionsSchema,
  installOptionsSchema,
  uninstallOptionsSchema,
  type CliOptions,
} from "../types/schemas";

const program = new Command();

program
  .option("--exe <path>", "Path to the executable")
  .option("--name <name>", "Display name for the context menu")
  .option("--uninstall", "Remove context menu entry")
  .action(async (opts: CliOptions) => {
    if (!(await isAdmin())) {
      logger.error("✘ This script must be run as administrator.");
      process.exit(1);
    }

    try {
      // Validate input with Zod
      const parsedOptions = cliOptionsSchema.parse(opts);

      if (parsedOptions.uninstall) {
        const uninstallOptions = uninstallOptionsSchema.parse(parsedOptions);
        await removeContextMenu(uninstallOptions.name);
        logger.info(`✅ Context menu '${uninstallOptions.name}' removed!`);
        return;
      }

      const installOptions = installOptionsSchema.parse(parsedOptions);

      if (!(await validateExecutablePath(installOptions.exe))) {
        logger.error(`✘ Executable not found at: ${installOptions.exe}`);
        process.exit(1);
      }

      logger.info(`✔ Found executable at: ${installOptions.exe}`);
      await addContextMenu(installOptions.exe, installOptions.name);
      logger.info(`✅ Context menu '${installOptions.name}' added!`);
    } catch (err) {
      if (err instanceof Error && "issues" in err) {
        // Zod validation error
        logger.error("✘ Invalid arguments:");
        const zodError = err as any;
        zodError.issues.forEach((issue: any) => {
          logger.error(`  - ${issue.path.join(".")}: ${issue.message}`);
        });
        logger.info(
          'Usage: bun run . -- --exe "path/to/executable" --name "Display Name"',
        );
        logger.info('       bun run . -- --name "Display Name" --uninstall');
      } else {
        logger.error(err, "✘ Unexpected error");
      }
      process.exit(1);
    }
  });

await program.parseAsync();
