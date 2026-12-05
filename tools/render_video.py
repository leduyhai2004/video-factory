"""Render a local preview implementing window.renderFrame(seconds) to an MP4."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import math
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread

from playwright.sync_api import sync_playwright

WIDTH, HEIGHT, FPS = 1920, 1080, 30


class PreviewHandler(SimpleHTTPRequestHandler):
    def log_message(self, format, *args):
        pass


def render(scene, voice, output, seconds):
    if not (scene / "index.html").is_file() or not voice.is_file():
        raise ValueError("Expected index.html in the scene directory and a local narration file.")

    duration = float(subprocess.check_output([
        "ffprobe", "-v", "error", "-select_streams", "a:0",
        "-show_entries", "stream=duration", "-of", "csv=p=0", str(voice),
    ], text=True).strip())
    if not math.isfinite(duration) or duration <= 0:
        raise ValueError("Narration must have a measurable positive duration.")
    if seconds is not None and (not math.isfinite(seconds) or not 0 < seconds <= duration):
        raise ValueError(f"Sample length must be positive and at most {duration:.3f} seconds.")
    frames = math.ceil((duration if seconds is None else seconds) * FPS)

    if output.exists():
        raise FileExistsError(f"Output already exists: {output}")
    output.parent.mkdir(parents=True, exist_ok=True)

    with TemporaryDirectory(dir=output.parent) as temp, ThreadingHTTPServer(
        ("127.0.0.1", 0), partial(PreviewHandler, directory=scene)
    ) as server:
        draft = Path(temp) / "render.mp4"
        worker = Thread(target=server.serve_forever, daemon=True)
        worker.start()
        try:
            with sync_playwright() as playwright:
                browser = playwright.chromium.launch(channel="msedge", args=["--enable-unsafe-swiftshader"])
                page = browser.new_page(
                    viewport={"width": WIDTH, "height": HEIGHT}, device_scale_factor=1,
                )
                errors = []
                page.on("pageerror", lambda error: errors.append(str(error)))
                page.on("response", lambda response: errors.append(
                    f"HTTP {response.status}: {response.url}"
                ) if response.status >= 400 else None)
                page.goto(f"http://127.0.0.1:{server.server_port}/index.html")
                page.wait_for_function("typeof window.renderFrame === 'function'")
                page.evaluate("document.fonts.ready")
                canvas = page.locator("canvas[data-video]")
                if canvas.count() != 1 or not canvas.evaluate(
                    "(canvas, size) => canvas.width === size[0] && canvas.height === size[1]",
                    [WIDTH, HEIGHT],
                ):
                    raise ValueError("Expected one native 1920 × 1080 canvas[data-video].")

                command = [
                    "ffmpeg", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS),
                    "-c:v", "png", "-i", "-", "-i", str(voice),
                    "-map", "0:v:0", "-map", "1:a:0", "-af", "apad",
                    "-t", str(frames / FPS), "-c:v", "libx264", "-pix_fmt", "yuv420p",
                    "-c:a", "aac", "-movflags", "+faststart", str(draft),
                ]
                with subprocess.Popen(command, stdin=subprocess.PIPE) as encoder:
                    try:
                        for frame in range(frames):
                            page.evaluate("t => window.renderFrame(t)", frame / FPS)
                            encoder.stdin.write(page.screenshot())
                            if errors:
                                raise RuntimeError(errors[0])
                        encoder.stdin.close()
                        if encoder.wait() != 0:
                            raise RuntimeError("FFmpeg encoding failed.")
                    except BaseException:
                        encoder.kill()
                        raise
                browser.close()
            streams = json.loads(subprocess.check_output([
                "ffprobe", "-v", "error", "-show_entries",
                "stream=codec_type,width,height,nb_frames", "-of", "json", str(draft),
            ], text=True))["streams"]
            video = next((stream for stream in streams if stream["codec_type"] == "video"), {})
            if (video.get("width"), video.get("height"), video.get("nb_frames")) != (
                WIDTH, HEIGHT, str(frames),
            ) or not any(stream["codec_type"] == "audio" for stream in streams):
                raise RuntimeError("Encoded MP4 is missing the expected video frames or audio.")
            # A hard link publishes the completed MP4 without replacing an existing file.
            output.hardlink_to(draft)
        finally:
            server.shutdown()
            worker.join()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("scene", type=Path, help="Static preview directory containing index.html")
    parser.add_argument("voice", type=Path, help="Approved narration WAV")
    parser.add_argument("output", type=Path, help="Destination MP4")
    parser.add_argument("--seconds", type=float, help="Render only this many opening seconds")
    args = parser.parse_args()
    try:
        render(args.scene.resolve(), args.voice.resolve(), args.output.resolve(), args.seconds)
    except (OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"{error}\n")
