import {
  ConfigPlugin,
  IOSConfig,
  withInfoPlist,
  withXcodeProject,
  withDangerousMod,
} from '@expo/config-plugins';
import { mkdirSync, copyFileSync, existsSync } from 'fs';
import { join, basename, resolve } from 'path';

const { addResourceFileToGroup, ensureGroupRecursively } = IOSConfig.XcodeUtils;

export type WithIconFontOptions = {
  /** Paths to TTF/OTF files, relative to the project root. */
  fonts: string[];
};

export default function withIconFont(
  config: Parameters<ConfigPlugin<WithIconFontOptions>>[0],
  options: WithIconFontOptions
) {
  config = registerFontsInIosInfoPlist(config, options);
  config = copyFontsIntoIosXcodeProject(config, options);
  config = copyFontsIntoAndroidAssets(config, options);
  return config;
}

function registerFontsInIosInfoPlist(
  config: Parameters<ConfigPlugin<WithIconFontOptions>>[0],
  { fonts }: WithIconFontOptions
) {
  return withInfoPlist(config, (cfg) => {
    const alreadyRegisteredFonts: string[] = Array.isArray(cfg.modResults.UIAppFonts)
      ? (cfg.modResults.UIAppFonts as string[])
      : [];

    cfg.modResults.UIAppFonts = [
      ...new Set([...alreadyRegisteredFonts, ...fonts.map(toFilename)]),
    ];

    return cfg;
  });
}

function copyFontsIntoIosXcodeProject(
  config: Parameters<ConfigPlugin<WithIconFontOptions>>[0],
  { fonts }: WithIconFontOptions
) {
  return withXcodeProject(config, (cfg) => {
    const projectRoot = cfg.modRequest.projectRoot;
    const iosProjectRoot = cfg.modRequest.platformProjectRoot;
    const appName = cfg.modRequest.projectName ?? (cfg.name as string);

    const xcodeFontsGroupPath = `${appName}/Fonts`;
    const nativeFontsDir = join(iosProjectRoot, appName, 'Fonts');

    mkdirSync(nativeFontsDir, { recursive: true });
    ensureGroupRecursively(cfg.modResults, xcodeFontsGroupPath);

    for (const fontRelativePath of fonts) {
      const sourceFile = resolveSourcePath(projectRoot, fontRelativePath);
      if (!fontExistsOrWarn(sourceFile)) continue;

      const destinationFile = join(nativeFontsDir, toFilename(fontRelativePath));
      copyFileSync(sourceFile, destinationFile);

      addResourceFileToGroup({
        filepath: destinationFile,
        groupName: xcodeFontsGroupPath,
        project: cfg.modResults,
        isBuildFile: true,
        verbose: false,
      });
    }

    return cfg;
  });
}

function copyFontsIntoAndroidAssets(
  config: Parameters<ConfigPlugin<WithIconFontOptions>>[0],
  { fonts }: WithIconFontOptions
) {
  return withDangerousMod(config, [
    'android',
    (cfg) => {
      const projectRoot = cfg.modRequest.projectRoot;
      const androidFontsDir = join(
        cfg.modRequest.platformProjectRoot,
        'app', 'src', 'main', 'assets', 'fonts'
      );

      mkdirSync(androidFontsDir, { recursive: true });

      for (const fontRelativePath of fonts) {
        const sourceFile = resolveSourcePath(projectRoot, fontRelativePath);
        if (!fontExistsOrWarn(sourceFile)) continue;

        copyFileSync(sourceFile, join(androidFontsDir, toFilename(fontRelativePath)));
      }

      return cfg;
    },
  ]);
}

function toFilename(fontPath: string): string {
  return basename(fontPath);
}

function resolveSourcePath(projectRoot: string, relativePath: string): string {
  return resolve(projectRoot, relativePath);
}

function fontExistsOrWarn(absolutePath: string): boolean {
  if (!existsSync(absolutePath)) {
    console.warn(`[withIconFont] Font not found, skipping: ${absolutePath}`);

    return false;
  }

  return true;
}
