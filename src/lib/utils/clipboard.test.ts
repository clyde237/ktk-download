import { describe, expect, it, vi } from 'vitest';
import { canAutoInspectAfterPaste, readClipboardText } from './clipboard';

describe('clipboard & auto-inspect helpers', () => {
  it('prefers native Tauri clipboard reader when available', async () => {
    const readNative = vi.fn().mockResolvedValue('https://example.com/video.mp4');
    const readWeb = vi.fn().mockResolvedValue('https://fallback.example/other.mp4');

    const result = await readClipboardText({ readNative, readWeb });

    expect(result).toBe('https://example.com/video.mp4');
    expect(readNative).toHaveBeenCalledOnce();
    expect(readWeb).not.toHaveBeenCalled();
  });

  it('falls back to browser clipboard when native reader throws', async () => {
    const readNative = vi.fn().mockRejectedValue(new Error('Tauri indisponible'));
    const readWeb = vi.fn().mockResolvedValue('https://fallback.example/video.m3u8');

    const result = await readClipboardText({ readNative, readWeb });

    expect(result).toBe('https://fallback.example/video.m3u8');
    expect(readWeb).toHaveBeenCalledOnce();
  });

  it('returns null when both clipboard readers fail', async () => {
    const readNative = vi.fn().mockRejectedValue(new Error('Vide'));
    const readWeb = vi.fn().mockRejectedValue(new Error('Permission refusée'));

    const result = await readClipboardText({ readNative, readWeb });

    expect(result).toBeNull();
  });

  it('allows auto-inspect only when pasted URL is valid and component is idle', () => {
    expect(
      canAutoInspectAfterPaste({
        hasValidationResult: true,
        validationError: null,
        isInspecting: false,
        disabled: false
      })
    ).toBe(true);

    expect(
      canAutoInspectAfterPaste({
        hasValidationResult: false,
        validationError: 'URL invalide',
        isInspecting: false,
        disabled: false
      })
    ).toBe(false);

    expect(
      canAutoInspectAfterPaste({
        hasValidationResult: true,
        validationError: null,
        isInspecting: true,
        disabled: false
      })
    ).toBe(false);

    expect(
      canAutoInspectAfterPaste({
        hasValidationResult: true,
        validationError: null,
        isInspecting: false,
        disabled: true
      })
    ).toBe(false);
  });
});
