"""Ensure the homepage's published PPT release exists in COS before deployment."""
from hashlib import md5
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory

from ppt_release import MANIFEST, sync, validated_entries, version_for


def release_from_html(html):
    match = re.search(r'<body\s+data-ppt-release="([^"]+)">', html)
    if not match:
        raise ValueError("Homepage is missing its data-ppt-release setting")
    return match[1]


def published_html(html, tag, entries, site_url):
    version = version_for(tag)
    allowed = {entry["path"] for entry in entries}
    path_pattern = re.compile(
        rf"assets/(?:slides-{re.escape(version)}/[\w./-]+|"
        rf"documents/company-introduction-{re.escape(version)}\.pptx)"
    )
    asset_root = f"{site_url.rstrip('/')}/company-ppt/{version}/"
    if not (static_assets := set(path_pattern.findall(html))) or not static_assets <= allowed:
        raise ValueError(f"Homepage PPT assets missing from Release: {sorted(static_assets - allowed)}")
    if f"assets/documents/company-introduction-{version}.pptx" not in static_assets:
        raise ValueError("Homepage has no download link for the selected PPTX")
    motion_paths = set(re.findall(r'"(assets/slides-[^"]+)"', Path("slide-motion-data.js").read_text(encoding="utf-8")))
    if missing := motion_paths - allowed:
        raise ValueError(f"Slide motion assets missing from Release: {sorted(missing)}")
    html = path_pattern.sub(lambda match: asset_root + match[0], html)
    body = f'<body data-ppt-release="{tag}">'
    return html.replace(body, f'<body data-ppt-release="{tag}" data-ppt-asset-root="{asset_root}">', 1)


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
        raise SystemExit(f"PPT deployment check failed: {code}") from None
