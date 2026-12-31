"""Run from a clean checkout of liangce-ai-showcase. Never delete remote files."""
import base64
import hashlib
import os
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

from qcloud_cos import CosConfig, CosS3Client

ROOT_FILES = (
    "index.html", "styles.css", "glass-controls.css", "app.js", "media-data.js", "video-parts.js",
    "stream-data.js", "stream-player.js", "slide-motion-data.js",
)
MIME = {
    ".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8",
    ".js": "text/javascript; charset=utf-8", ".json": "application/json",
    ".webmanifest": "application/manifest+json", ".pdf": "application/pdf",
    ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png",
    ".webp": "image/webp", ".gif": "image/gif", ".ico": "image/x-icon",
    ".mp3": "audio/mpeg", ".mp4": "video/mp4", ".m4s": "video/iso.segment",
    ".m3u8": "application/vnd.apple.mpegurl", ".ts": "video/mp2t",
    ".part": "application/octet-stream", ".bin": "application/octet-stream",
}


def site_files():
    files = [Path(name) for name in ROOT_FILES]
    for folder in map(Path, ("assets", "templates", "vendor")):
        if folder.is_symlink() or not folder.is_dir():
            raise SystemExit(f"Invalid site directory: {folder}")
        for path in folder.rglob("*"):
            if any(part.startswith(".") for part in path.parts):
                continue
            if path.is_symlink():
                raise SystemExit(f"Refusing symlink: {path}")
            if path.is_file() and path.suffix.lower() in MIME:
                files.append(path)
    for path in files:
        if path.is_symlink() or not path.is_file():
            raise SystemExit(f"Invalid site file: {path}")
        with path.open("rb") as stream:
            if stream.read(48).startswith(b"version https://git-lfs.github.com/spec/v1"):
                raise SystemExit(f"Unresolved Git LFS file: {path}")
    return files


def remote_etags(client, bucket):
    etags, marker = {}, ""
    while True:
        page = client.list_objects(Bucket=bucket, Marker=marker)
        for obj in page.get("Contents", []):
            etags[obj["Key"]] = obj["ETag"].strip('"').lower()
        if str(page["IsTruncated"]).lower() == "false":
            return etags
        if not page.get("NextMarker") or marker == page["NextMarker"]:
            raise SystemExit("Invalid COS pagination marker")
        marker = page["NextMarker"]


def stage(path):
    if path == Path("index.html"):
        return 4
    return {".m3u8": 1, ".js": 2, ".css": 2, ".html": 3}.get(path.suffix.lower(), 0)


def deploy(client, bucket):
    files = site_files()
    etags = remote_etags(client, bucket)

    def upload(path):
        key = path.as_posix()
        with path.open("rb") as stream:
            digest = hashlib.file_digest(stream, "md5")
            if etags.get(key) == digest.hexdigest():
                return False
            stream.seek(0)
            client.put_object(
                Bucket=bucket, Key=key, Body=stream,
                ContentMD5=base64.b64encode(digest.digest()).decode("ascii"),
                ContentType=MIME[path.suffix.lower()],
                CacheControl="no-cache" if stage(path) else "public, max-age=3600",
            )
        return True

    count = 0
    with ThreadPoolExecutor(max_workers=6) as pool:
        for number, label in enumerate(("assets", "playlists", "scripts/styles", "pages", "home")):
            jobs = {pool.submit(upload, p): p for p in files if stage(p) == number}
            changed = 0
            for job in as_completed(jobs):
                if job.exception():
                    pool.shutdown(cancel_futures=True)
                    print(f"Failed: {jobs[job]}", flush=True)
                changed += job.result()
            count += changed
            print(f"{label}: {changed}/{len(jobs)} uploaded", flush=True)
    print(f"Total: {count} uploaded, {len(files) - count} unchanged, 0 deleted")


if __name__ == "__main__":
    for name in ("COS_BUCKET", "COS_REGION", "COS_SECRET_ID", "COS_SECRET_KEY"):
        if not os.getenv(name):
            raise SystemExit(f"Missing {name}")
    config = CosConfig(
        Region=os.environ["COS_REGION"], SecretId=os.environ["COS_SECRET_ID"],
        SecretKey=os.environ["COS_SECRET_KEY"], Token=os.getenv("COS_SESSION_TOKEN") or None,
        Scheme="https",
    )
    try:
        deploy(CosS3Client(config), os.environ["COS_BUCKET"])
    except Exception as exc:
        # SDK exception messages can contain request details. Log only the error code.
        code = getattr(exc, "get_error_code", lambda: type(exc).__name__)()
        raise SystemExit(f"COS deployment failed: {code}") from None
