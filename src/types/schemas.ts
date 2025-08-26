import { z } from "zod";

export const cliOptionsSchema = z.object({
  exe: z.string().optional(),
  name: z.string().optional(),
  uninstall: z.boolean().optional(),
});

export const installOptionsSchema = z.object({
  exe: z.string().min(1, "Executable path is required"),
  name: z.string().min(1, "Display name is required"),
  uninstall: z.literal(undefined).optional(),
});

export const uninstallOptionsSchema = z.object({
  exe: z.string().optional(),
  name: z.string().min(1, "Display name is required for uninstall"),
  uninstall: z.literal(true),
});

export type CliOptions = z.infer<typeof cliOptionsSchema>;
export type InstallOptions = z.infer<typeof installOptionsSchema>;
export type UninstallOptions = z.infer<typeof uninstallOptionsSchema>;
