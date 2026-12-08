import { readText as readTauriClipboardText } from '@tauri-apps/plugin-clipboard-manager';

export interface ClipboardReadOptions {
  readNative?: () => Promise<string>;
  readWeb?: () => Promise<string>;
}

/**
 * Lit le texte du presse-papier système via le plugin natif Tauri (fiable sous Linux/WebKitGTK),
 * avec repli sur `navigator.clipboard.readText()` hors environnement Tauri.
 */
export async function readClipboardText(
  options: ClipboardReadOptions = {}
): Promise<string | null> {
  const readNative = options.readNative ?? readTauriClipboardText;
  try {
    const text = await readNative();
    if (typeof text === 'string') {
      return text;
    }
  } catch {
    // Hors Tauri (ex. prévisualisation navigateur) ou presse-papier vide/non textuel : repli web.
  }

  const readWeb =
    options.readWeb ??
    (typeof navigator !== 'undefined' && navigator.clipboard?.readText
      ? () => navigator.clipboard.readText()
      : undefined);

  if (readWeb) {
    try {
      const text = await readWeb();
      if (typeof text === 'string') {
        return text;
      }
    } catch {
      return null;
    }
  }

  return null;
}

/**
 * Détermine si une URL collée doit déclencher immédiatement l'analyse vidéo.
 */
export function canAutoInspectAfterPaste(params: {
  hasValidationResult: boolean;
  validationError: string | null;
  isInspecting: boolean;
  disabled: boolean;
}): boolean {
  return (
    params.hasValidationResult &&
    !params.validationError &&
    !params.isInspecting &&
    !params.disabled
  );
}
