"""Prepare and sync the assets for one company PPT release."""
from argparse import ArgumentParser
from base64 import b64encode
from hashlib import file_digest, sha256
import json
import os
from pathlib import Path, PurePosixPath
import re
from urllib.request import Request, urlopen


MANIFEST = "ppt-manifest.json"
V13_PDF = "assets/documents/company-introduction-v13.pdf"
V13_PDF_MD5 = "2691ebcefe33127e2db37218588b10b4"
V13_OLD_MANIFEST_MD5 = "ac07e870c0d2f54253006a13a291f689"
V13_PPTX_ONLY_MANIFEST_SHA256 = "797041bce36687263b82179367070da5b99fe2740678ea5d364995895f158cda"
TYPES = {
    ".pptx": "application/vnd.openxmlformats-officedocument.presentationml.presentation",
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


def document_path(version):
    return f"assets/documents/company-introduction-{version}.pptx"


def valid_path(path, version):
    if not isinstance(path, str):
        return False
    if path == document_path(version):
        return True
    return bool(re.fullmatch(
        rf"assets/slides-{re.escape(version)}/(?:[a-zA-Z0-9_-]+\.png|"
        r"media/[a-zA-Z0-9_.-]+\.(?:png|gif|mp4|mov))", path
    ))


def checksum(path):
    with path.open("rb") as stream:
        return file_digest(stream, "sha256").hexdigest()


def reuse_key(entry, version):
    source = entry.get("reuse_from")
    if source is None:
        return None
    if not isinstance(source, str):
        raise ValueError("Invalid reused PPT asset key")
    prefix, _, path = source.partition("/assets/")
    match = re.fullmatch(r"company-ppt/(v[0-9]+(?:-[a-z0-9]+)*)", prefix)
    if (not match or match[1] == version or not valid_path("assets/" + path, match[1])
            or path.startswith("documents/") or entry["path"] == document_path(version)
            or PurePosixPath(path).suffix != PurePosixPath(entry["path"]).suffix):
        raise ValueError(f"Invalid reused PPT asset: {entry['path']}")
    return source


def verify_reused_assets(client, bucket, entries, version):
    from qcloud_cos.cos_exception import CosServiceError

    site_url = os.environ.get("SHOWCASE_SITE_URL")
    verified = {}
    for entry in entries:
        if not (key := reuse_key(entry, version)):
            continue
        if key not in verified:
            try:
                headers = client.head_object(Bucket=bucket, Key=key)
            except CosServiceError as exc:
                if exc.get_status_code() != 403 or not site_url:
                    raise
                # The deployment identity may lack HeadObject on published assets.
                request = Request(f"{site_url.rstrip('/')}/{key}", method="HEAD",
                                  headers={"Cache-Control": "no-cache"})
                with urlopen(request, timeout=15) as response:
                    headers = response.headers
            verified[key] = {name.lower(): value for name, value in headers.items()}
        metadata = verified[key]
        if (int(metadata.get("content-length", -1)) != entry["bytes"]
                or metadata.get("x-cos-meta-sha256") != entry["sha256"]):
            raise ValueError(f"Existing COS asset does not match the publishing manifest: {key}")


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
        reuse_key(entry, version)
        seen.add(name)
        paths.add(path)
    if document_path(version) not in paths or f"assets/slides-{version}/slide-01.png" not in paths:
        raise ValueError("PPTX or first preview page missing")
    return entries


def asset_identity(entry):
    return entry["sha256"], entry["bytes"], PurePosixPath(entry["path"]).suffix


def prepare(version, root, output, reuse_manifests=()):
    reusable = {}
    for source in reuse_manifests:
        published = json.loads(source.read_text(encoding="utf-8"))
        prior = version_for("company-ppt-" + published["version"])
        if prior == version:
            raise ValueError("Select an already published version as the reuse source")
        for entry in validated_entries(published, prior):
            if entry["path"] != document_path(prior):
                key = reuse_key(entry, prior) or f"company-ppt/{prior}/{entry['path']}"
                if not key.startswith(f"company-ppt/{version}/"):
                    reusable.setdefault(asset_identity(entry), key)
    paths = [document_path(version)]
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
        entry = {
            "name": path.name, "path": name, "bytes": path.stat().st_size,
            "sha256": checksum(path),
        }
        if name != document_path(version) and (key := reusable.get(asset_identity(entry))):
            entry["reuse_from"] = key
        entries.append(entry)
    data = {"version": version, "files": entries}
    validated_entries(data, version)
    output.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    uploads = [entry for entry in entries if "reuse_from" not in entry]
    for entry in uploads:
        print(f"Upload {entry['path']} ({entry['bytes']:,} bytes)")
    print(f"{len(uploads)} assets to upload, {sum(entry['bytes'] for entry in uploads):,} bytes")
    print(f"{len(entries) - len(uploads)} existing assets to reuse")


def sync(version, directory, remove_v13_pdf=False):
    from qcloud_cos import CosConfig, CosS3Client

    manifest = directory / MANIFEST
    entries = validated_entries(json.loads(manifest.read_text(encoding="utf-8")), version)
    manifest_digest = sha256(manifest.read_bytes()).hexdigest()
    if remove_v13_pdf and (version != "v13" or manifest_digest != V13_PPTX_ONLY_MANIFEST_SHA256):
        raise ValueError("The V13 PDF cleanup requires the verified PPTX-only V13 manifest")
    for entry in entries:
        if reuse_key(entry, version):
            continue
        path = directory / entry["name"]
        if not path.exists():
            restore_parts(path, entry)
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
    verify_reused_assets(client, bucket, entries, version)

    def remote_object(key):
        page = client.list_objects(Bucket=bucket, Prefix=key, MaxKeys=1)
        return next((item for item in page.get("Contents", []) if item["Key"] == key), None)

    def upload(path, key, length, digest, replace_etag=None):
        print(f"Checking COS: {key}", flush=True)
        with path.open("rb") as stream:
            md5 = file_digest(stream, "md5")

            def matches(item):
                return item and (
                    int(item["Size"]) == length and item["ETag"].strip('"').lower() == md5.hexdigest()
                )

            prior = remote_object(key)
            if prior:
                if matches(prior):
                    return
                if prior["ETag"].strip('"').lower() != replace_etag:
                    raise ValueError(f"COS version already exists with different contents: {key}")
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
        if not reuse_key(entry, version):
            upload(directory / entry["name"], prefix + entry["path"], entry["bytes"], entry["sha256"])
    upload(manifest, prefix + MANIFEST, manifest.stat().st_size, manifest_digest,
           replace_etag=V13_OLD_MANIFEST_MD5 if remove_v13_pdf else None)
    if remove_v13_pdf:
        pdf_key = prefix + V13_PDF
        existing = remote_object(pdf_key)
        if existing:
            if int(existing["Size"]) != 956008325 or existing["ETag"].strip('"').lower() != V13_PDF_MD5:
                raise ValueError("The existing V13 PDF does not match the approved cleanup target")
            result = client.delete_object(Bucket=bucket, Key=pdf_key)
            if remote_object(pdf_key):
                raise ValueError("The V13 PDF is still present after deletion")
            if str(result.get("x-cos-delete-marker", "")).lower() == "true":
                print("COS bucket versioning created a delete marker", flush=True)
        print(f"Removed from current COS objects: {pdf_key}", flush=True)
    print(f"Ready: {prefix}{MANIFEST}", flush=True)


def restore_parts(path, entry):
    """Reassemble byte-for-byte assets when the Release uses smaller attachments."""
    from shutil import copyfileobj

    part_size = 40 * 1024 * 1024
    part_count = (entry["bytes"] + part_size - 1) // part_size
    parts = [path.with_name(f"{path.name}.{index:03d}.part") for index in range(1, part_count + 1)]
    if not all(part.is_file() and not part.is_symlink() for part in parts):
        return
    remaining = entry["bytes"]
    for part in parts:
        expected = min(part_size, remaining)
        if part.stat().st_size != expected:
            raise ValueError(f"Incorrect part size: {part.name}")
        remaining -= expected
    temporary = path.with_name(path.name + ".joining")
    try:
        with temporary.open("xb") as output:
            for part in parts:
                with part.open("rb") as source:
                    copyfileobj(source, output, length=1024 * 1024)
        if checksum(temporary) != entry["sha256"]:
            raise ValueError(f"Incorrect SHA-256 after joining: {path.name}")
        temporary.replace(path)
    finally:
        temporary.unlink(missing_ok=True)


def main():
    parser = ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    local = commands.add_parser("prepare")
    local.add_argument("tag")
    local.add_argument("root", type=Path)
    local.add_argument("manifest", type=Path)
    local.add_argument("--reuse-manifest", type=Path, action="append", default=[],
                       help="Manifest from an already synchronized company PPT Release")
    remote = commands.add_parser("sync")
    remote.add_argument("tag")
    remote.add_argument("directory", type=Path)
    remote.add_argument("--remove-v13-pdf", action="store_true")
    args = parser.parse_args()
    try:
        version = version_for(args.tag)
        if args.command == "prepare":
            prepare(version, args.root, args.manifest, args.reuse_manifest)
        else:
            sync(version, args.directory, args.remove_v13_pdf)
    except (ValueError, OSError, KeyError) as exc:
        raise SystemExit(str(exc)) from None
    except Exception as exc:
        code = getattr(exc, "get_error_code", lambda: type(exc).__name__)()
        status = getattr(exc, "get_status_code", lambda: "n/a")()
        raise SystemExit(f"PPT release failed: {code} (HTTP {status})") from None


if __name__ == "__main__":
    main()
