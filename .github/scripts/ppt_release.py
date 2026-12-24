"""Prepare and sync the assets for one company PPT release."""
from argparse import ArgumentParser
from base64 import b64encode
from hashlib import file_digest, sha256
import json
import os
from pathlib import Path, PurePosixPath
import re


MANIFEST = "ppt-manifest.json"
TYPES = {
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
    ".pdf": "application/pdf",
    ".png": "image/png",
    ".gif": "image/gif",
    ".mp4": "video/mp4",
    ".mov": "video/quicktime",
    ".json": "application/json",
}


def version_for(tag):
    match = re.fullmatch(r"company-ppt-(v[0-9]+(?:-[a-z0-9]+)*)", tag)
    if not match:
        raise ValueError("Invalid PPT release tag")
    return match[1]


def document_paths(version):
    return [f"assets/documents/company-introduction-{version}.{ext}" for ext in ("pptx", "pdf")]


def valid_path(path, version):
    if not isinstance(path, str):
        return False
    if path in document_paths(version):
        return True
    return bool(re.fullmatch(
        rf"assets/slides-{re.escape(version)}/(?:[a-zA-Z0-9_-]+\.png|"
        r"media/[a-zA-Z0-9_.-]+\.(?:png|gif|mp4|mov))", path
    ))


def checksum(path):
    with path.open("rb") as stream:
        return file_digest(stream, "sha256").hexdigest()


def validated_entries(data, version):
    if data["version"] != version:
        raise ValueError("Manifest version does not match release tag")
    entries = data["files"]
    seen = set()
    paths = set()
    for entry in entries:
        path = entry["path"]
        if not valid_path(path, version):
            raise ValueError("Invalid destination path in PPT manifest")
        name = PurePosixPath(path).name
        if name in seen or entry["name"] != name:
            raise ValueError(f"Invalid or duplicate Release asset name: {name}")
        if type(entry["bytes"]) is not int or not 0 < entry["bytes"] < 2**31:
            raise ValueError(f"Invalid Release asset size: {name}")
        if not re.fullmatch(r"[0-9a-f]{64}", entry["sha256"]):
            raise ValueError(f"Invalid SHA-256: {name}")
        seen.add(name)
        paths.add(path)
    if not set(document_paths(version)).issubset(paths) or f"assets/slides-{version}/slide-01.png" not in paths:
        raise ValueError("PPTX, PDF or first preview page missing")
    return entries


def prepare(version, root, output):
    paths = document_paths(version)
    slides = root / "assets" / f"slides-{version}"
    paths += [
        path.relative_to(root).as_posix() for path in sorted(slides.rglob("*"))
        if path.is_file() and valid_path(path.relative_to(root).as_posix(), version)
    ]
    entries = []
    for name in paths:
        path = root / name
        if path.is_symlink() or not path.is_file() or not 0 < path.stat().st_size < 2**31:
            raise ValueError(f"Invalid or oversized Release file: {name}")
        entries.append({
            "name": path.name, "path": name, "bytes": path.stat().st_size,
            "sha256": checksum(path),
        })
    data = {"version": version, "files": entries}
    validated_entries(data, version)
    output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"{len(entries)} assets, {sum(entry['bytes'] for entry in entries):,} bytes")


def sync(version, directory):
    from qcloud_cos import CosConfig, CosS3Client

    manifest = directory / MANIFEST
    entries = validated_entries(json.loads(manifest.read_text(encoding="utf-8")), version)
    for entry in entries:
        path = directory / entry["name"]
        if path.is_symlink() or not path.is_file() or path.stat().st_size != entry["bytes"]:
            raise ValueError(f"Missing file or incorrect size: {path.name}")
        if checksum(path) != entry["sha256"]:
            raise ValueError(f"Incorrect SHA-256: {path.name}")

    bucket = os.environ["COS_BUCKET"]
    client = CosS3Client(CosConfig(
        Region=os.environ["COS_REGION"], SecretId=os.environ["COS_SECRET_ID"],
        SecretKey=os.environ["COS_SECRET_KEY"], Scheme="https",
    ))
    prefix = f"company-ppt/{version}/"

    def remote_object(key):
        page = client.list_objects(Bucket=bucket, Prefix=key, MaxKeys=1)
        return next((item for item in page.get("Contents", []) if item["Key"] == key), None)

    def upload(path, key, length, digest):
        print(f"Checking COS: {key}", flush=True)
        with path.open("rb") as stream:
            md5 = file_digest(stream, "md5")

            def matches(item):
                return item and (
                    int(item["Size"]) == length and item["ETag"].strip('"').lower() == md5.hexdigest()
                )

            prior = remote_object(key)
            if prior:
                if not matches(prior):
                    raise ValueError(f"COS version already exists with different contents: {key}")
                return
            stream.seek(0)
            # Use the same COS operations as the site's existing deployment job.
            client.put_object(
                Bucket=bucket, Key=key, Body=stream,
                ContentMD5=b64encode(md5.digest()).decode("ascii"),
                ContentType=TYPES[path.suffix.lower()],
                Metadata={"x-cos-meta-sha256": digest},
            )
            if not matches(remote_object(key)):
                raise ValueError(f"COS upload verification failed: {key}")
        print(key, flush=True)

    for entry in entries:
        upload(directory / entry["name"], prefix + entry["path"], entry["bytes"], entry["sha256"])
    upload(manifest, prefix + MANIFEST, manifest.stat().st_size, sha256(manifest.read_bytes()).hexdigest())
    print(f"Ready: {prefix}{MANIFEST}", flush=True)


def main():
    parser = ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    local = commands.add_parser("prepare")
    local.add_argument("tag")
    local.add_argument("root", type=Path)
    local.add_argument("manifest", type=Path)
    remote = commands.add_parser("sync")
    remote.add_argument("tag")
    remote.add_argument("directory", type=Path)
    args = parser.parse_args()
    try:
        version = version_for(args.tag)
        if args.command == "prepare":
            prepare(version, args.root, args.manifest)
        else:
            sync(version, args.directory)
    except (ValueError, OSError, KeyError) as exc:
        raise SystemExit(str(exc)) from None
    except Exception as exc:
        code = getattr(exc, "get_error_code", lambda: type(exc).__name__)()
        status = getattr(exc, "get_status_code", lambda: "n/a")()
        raise SystemExit(f"PPT release failed: {code} (HTTP {status})") from None


if __name__ == "__main__":
    main()
