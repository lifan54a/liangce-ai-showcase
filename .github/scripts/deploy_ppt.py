"""Ensure the homepage's published PPT release exists in COS before deployment."""
from hashlib import md5
from html import escape
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from ppt_release import MANIFEST, checksum, reuse_key, sync, validated_entries, verify_reused_assets, version_for


def release_from_html(html):
    match = re.search(r'<body\s+data-ppt-release="([^"]+)">', html)
    if not match:
        raise ValueError("Homepage is missing its data-ppt-release setting")
    return match[1]


def read_site_data(filename, variable):
    source = Path(filename).read_text(encoding="utf-8")
    match = re.search(rf"^window\.{variable}\s*=\s*", source, flags=re.MULTILINE)
    if not match:
        raise ValueError(f"Missing {variable} in {filename}")
    return json.JSONDecoder().raw_decode(source[match.end():])[0]


def verify_case_videos():
    motion = read_site_data("slide-motion-data.js", "SLIDE_MOTION")
    references = set()
    for page, config in motion.items():
        video = config.get("video", {})
        if "caseFile" not in video:
            continue
        path = video["caseFile"]
        digest = video.get("caseSha256")
        if (not isinstance(path, str) or not re.fullmatch(r"assets/videos/[a-z0-9-]+\.mp4", path)
                or not isinstance(digest, str) or not re.fullmatch(r"[0-9a-f]{64}", digest)
                or "file" in video or "fallback" in video):
            raise ValueError(f"Invalid shared case video on slide {page}")
        references.add((path, digest))
    if not references:
        return

    streams = read_site_data("stream-data.js", "STREAM_FILES")
    resources = read_site_data("stream-data.js", "STREAM_RESOURCES")
    original_files = read_site_data("video-parts.js", "VIDEO_FILES")
    for path, digest in sorted(references):
        if path not in streams or path not in original_files:
            raise ValueError(f"Shared case video has no HLS or compatible playback entry: {path}")
        stream = streams[path]
        playlist = stream["playlist"]
        if not re.fullmatch(r"assets/hls/[a-z0-9-]+/index\.m3u8", playlist):
            raise ValueError(f"Invalid shared case playlist: {playlist}")
        segments = set(stream["resources"])
        if playlist not in segments or not set(stream["firstResources"]) <= segments:
            raise ValueError(f"Incomplete shared case playlist manifest: {playlist}")
        fallback = original_files[path]
        if fallback["sha256"] != digest:
            raise ValueError(f"Shared case video content has changed: {path}")
        if not fallback["parts"] or sum(part["bytes"] for part in fallback["parts"]) != fallback["bytes"]:
            raise ValueError(f"Incomplete compatible data for shared case video: {path}")
        for part in fallback["parts"]:
            resource = resources.get(part["path"])
            if part["path"] not in segments or resource != part:
                raise ValueError(f"Shared case video has an unverified fallback part: {path}")
        prefix = playlist.rsplit("/", 1)[0]
        for resource_path in sorted(segments):
            info = resources.get(resource_path)
            if not info or not re.fullmatch(
                    rf"{re.escape(prefix)}/(?:index\.m3u8|init\.mp4|segment-[0-9]+\.m4s)", resource_path):
                raise ValueError(f"Unknown resource in shared case playlist: {resource_path}")
            file = Path(resource_path)
            if (info["path"] != resource_path or file.is_symlink() or not file.is_file()
                    or file.stat().st_size != info["bytes"] or checksum(file) != info["sha256"]):
                raise ValueError(f"Shared case video resource failed verification: {resource_path}")


def published_html(html, tag, entries, site_url):
    version = version_for(tag)
    allowed = {entry["path"] for entry in entries}
    path_pattern = re.compile(
        rf"assets/(?:slides-{re.escape(version)}/[\w./-]+|"
        rf"documents/company-introduction-{re.escape(version)}\.pptx)"
    )
    asset_root = f"{site_url.rstrip('/')}/company-ppt/{version}/"
    aliases = {entry["path"]: f"{site_url.rstrip('/')}/{key}" for entry in entries
               if (key := reuse_key(entry, version))}
    if not (static_assets := set(path_pattern.findall(html))) or not static_assets <= allowed:
        raise ValueError(f"Homepage PPT assets missing from Release: {sorted(static_assets - allowed)}")
    if f"assets/documents/company-introduction-{version}.pptx" not in static_assets:
        raise ValueError("Homepage has no download link for the selected PPTX")
    motion_paths = set(re.findall(r'"(assets/slides-[^"]+)"', Path("slide-motion-data.js").read_text(encoding="utf-8")))
    if missing := motion_paths - allowed:
        raise ValueError(f"Slide motion assets missing from Release: {sorted(missing)}")
    verify_case_videos()
    html = path_pattern.sub(lambda match: aliases.get(match[0], asset_root + match[0]), html)
    body = f'<body data-ppt-release="{tag}">'
    attributes = f'data-ppt-release="{tag}" data-ppt-asset-root="{asset_root}"'
    if aliases:
        encoded_aliases = escape(json.dumps(aliases, separators=(",", ":")), quote=True)
        attributes += f' data-ppt-asset-aliases="{encoded_aliases}"'
    return html.replace(body, f'<body {attributes}>', 1)


def ensure_release(tag, html, site_url):
    from qcloud_cos import CosConfig, CosS3Client

    version = version_for(tag)
    repo = os.environ["GITHUB_REPOSITORY"]
    release = json.loads(subprocess.check_output(
        ["gh", "release", "view", tag, "--repo", repo, "--json", "isDraft"]
    ))
    if release["isDraft"]:
        raise ValueError(f"Release {tag} is still a draft")
    with TemporaryDirectory(prefix="showcase-ppt-") as temp:
        folder = Path(temp)
        command = ["gh", "release", "download", tag, "--repo", repo, "--dir", str(folder)]
        subprocess.run([*command, "--pattern", MANIFEST], check=True)
        manifest = (folder / MANIFEST).read_bytes()
        entries = validated_entries(json.loads(manifest), version)
        rendered = published_html(html, tag, entries, site_url)
        bucket = os.environ["COS_BUCKET"]
        client = CosS3Client(CosConfig(
            Region=os.environ["COS_REGION"], SecretId=os.environ["COS_SECRET_ID"],
            SecretKey=os.environ["COS_SECRET_KEY"], Scheme="https",
        ))
        key = f"company-ppt/{version}/{MANIFEST}"
        page = client.list_objects(Bucket=bucket, Prefix=key, MaxKeys=1)
        found = next((item for item in page.get("Contents", []) if item["Key"] == key), None)
        if found:
            if int(found["Size"]) != len(manifest) or found["ETag"].strip('"').lower() != md5(manifest).hexdigest():
                raise ValueError(f"COS contains a different manifest for {tag}; publish a new version tag")
            verify_reused_assets(client, bucket, entries, version)
            print(f"PPT version already synchronized: {tag}", flush=True)
        else:
            subprocess.run([*command, "--pattern", "*", "--skip-existing"], check=True)
            sync(version, folder)
        return rendered


if __name__ == "__main__":
    try:
        homepage = Path("index.html")
        source = homepage.read_text(encoding="utf-8")
        site = os.environ["SHOWCASE_SITE_URL"]
        result = ensure_release(release_from_html(source), source, site)
        homepage.write_text(result, encoding="utf-8")
    except (ValueError, KeyError, OSError, subprocess.CalledProcessError) as exc:
        raise SystemExit(str(exc)) from None
    except Exception as exc:
        code = getattr(exc, "get_error_code", lambda: type(exc).__name__)()
        status = getattr(exc, "get_status_code", lambda: "n/a")()
        raise SystemExit(f"PPT deployment check failed: {code} (HTTP {status})") from None
