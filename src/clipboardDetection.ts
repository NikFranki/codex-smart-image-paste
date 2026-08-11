import { execFile } from "node:child_process";

const IMAGE_CLIPBOARD_MARKERS = [
  /«class PNGf»/i,
  /«class AVIF»/i,
  /«class 8BPS»/i,
  /«class jp2\s»/i,
  /«class BMP\s»/i,
  /«class TPIC»/i,
  /GIF picture/i,
  /JPEG picture/i,
  /TIFF picture/i,
];

export function clipboardInfoContainsImage(clipboardInfo: string): boolean {
  return IMAGE_CLIPBOARD_MARKERS.some((marker) => marker.test(clipboardInfo));
}

export async function macClipboardContainsImage(): Promise<boolean> {
  if (process.platform !== "darwin") {
    return false;
  }

  return new Promise((resolve) => {
    execFile(
      "/usr/bin/osascript",
      ["-e", "clipboard info"],
      { encoding: "utf8", timeout: 1500, maxBuffer: 64 * 1024 },
      (error, stdout) => {
        if (error) {
          // Falling back to native paste is safer than swallowing normal text.
          resolve(false);
          return;
        }

        resolve(clipboardInfoContainsImage(stdout));
      },
    );
  });
}
