"""Prepare a business case video or validate changed showcase video assets."""

from argparse import ArgumentParser
from hashlib import file_digest, sha256
import json
from pathlib import Path
import re
import shutil
import subprocess
from tempfile import TemporaryDirectory


ROOT = Path(__file__).resolve().parents[1]
ID_PATTERN = r"[a-z0-9]+(?:-[a-z0-9]+)*"
CATEGORIES = ("design", "private", "ecommerce", "legal", "finance", "operations", "hr")
REGISTRIES = {
    "STREAM_FILES": "stream-data.js",
    "STREAM_RESOURCES": "stream-data.js",
    "VIDEO_FILES": "video-parts.js",
    "MEDIA_DATA": "media-data.js",
}
CASE_ARRAY = re.compile(r"^const cases = \[\n(.*?)^\];", re.MULTILINE | re.DOTALL)
CASE_ID = re.compile(r'^\s*\{\s*"?id"?\s*:\s*"([^"]+)"')
PATH_PROPERTY = re.compile(r'\b"?videoPath"?\s*:\s*"([^"]+)"')
POSTER_PROPERTY = re.compile(r'\b"?poster"?\s*:\s*"([^"]+)"')
HASH_PATTERN = r"[0-9a-f]{64}"


def read_file(name, base=None):
    if base:
        return subprocess.check_output(["git", "show", f"{base}:{name}"], cwd=ROOT).decode("utf-8")
    return (ROOT / name).read_text(encoding="utf-8")


def js_data(source, name):
    pattern = rf"^window\.{name}\s*=\s*(.*);\s*$"
    match = re.search(pattern, source, re.MULTILINE)
    if not match:
        raise ValueError(f"Missing window.{name}")
    return json.loads(match[1])


def case_rows(source):
    match = CASE_ARRAY.search(source)
    if not match:
        raise ValueError("Missing the business case array in app.js")
    rows = {}
    for line in match[1].splitlines():
        if not line.strip():
            continue
        identifier = CASE_ID.match(line)
        if not identifier or identifier[1] in rows:
            raise ValueError(f"Invalid or duplicated business case row: {line}")
        rows[identifier[1]] = line.strip().removesuffix(",")
    return match, rows


def catalog_paths(source):
    _, rows = case_rows(source)
    paths = set()
    for identifier, line in rows.items():
        if re.search(r'\b"?type"?\s*:\s*"interactive"', line):
            continue
        path = PATH_PROPERTY.search(line)
        paths.add(path[1] if path else video_path(identifier))
    works = re.search(r"^const aiVideoWorks = (.*);$", source, re.MULTILINE)
    if not works:
        raise ValueError("Missing AI video works in app.js")
    paths.update(work["videoPath"] for work in json.loads(works[1]))
    return paths


def video_path(identifier):
    return f"assets/videos/{identifier}.mp4"


def case_poster(identifier, row):
    match = POSTER_PROPERTY.search(row)
    return match[1] if match else f"assets/posters/{identifier}.jpg"


def digest(path):
    with path.open("rb") as stream:
        return file_digest(stream, "sha256").hexdigest()


def resource(path, target):
    return {"path": target, "bytes": path.stat().st_size, "sha256": digest(path)}


def ffmpeg(*args, cwd=None):
    subprocess.run(["ffmpeg", "-nostdin", "-hide_banner", "-loglevel", "error", *args],
                   cwd=cwd, check=True)


def probe(path):
    return json.loads(subprocess.check_output([
        "ffprobe", "-v", "error", "-show_entries",
        "format=format_name,duration:stream=codec_type,codec_name,pix_fmt",
        "-of", "json", str(path),
    ]))


def playlist_parts(path):
    lines = path.read_text(encoding="utf-8").splitlines()
    segments = [line for line in lines if line and not line.startswith("#")]
    expected = [f"segment-{number:03d}.m4s" for number in range(len(segments))]
    durations = re.findall(r"^#EXTINF:(\d+(?:\.\d+)?),$", "\n".join(lines), re.MULTILINE)
    uri_tags = [line for line in lines if "URI=" in line]
    if (not lines or lines[0] != "#EXTM3U" or lines[-1] != "#EXT-X-ENDLIST"
            or "#EXT-X-PLAYLIST-TYPE:VOD" not in lines
            or "#EXT-X-INDEPENDENT-SEGMENTS" not in lines
            or uri_tags != ['#EXT-X-MAP:URI="init.mp4"'] or not segments
            or segments != expected or len(durations) != len(segments)
            or any(float(duration) <= 0 for duration in durations)):
        raise ValueError(f"Expected a complete fMP4 VOD playlist: {path}")
    return ["init.mp4", *segments], sum(map(float, durations))


def assemble(paths, output):
    joined = sha256()
    length = 0
    with output.open("wb") as stream:
        for path in paths:
            with path.open("rb") as part:
                while chunk := part.read(1024 * 1024):
                    joined.update(chunk)
                    length += len(chunk)
                    stream.write(chunk)
    return length, joined.hexdigest()


def verify_playback(path, expected_duration):
    data = probe(path)
    videos = [stream for stream in data["streams"] if stream["codec_type"] == "video"]
    audio = [stream for stream in data["streams"] if stream["codec_type"] == "audio"]
    duration = float(data["format"]["duration"])
    if ("mp4" not in data["format"]["format_name"].split(",")
            or len(videos) != 1 or videos[0]["codec_name"] != "h264"
            or videos[0].get("pix_fmt") != "yuv420p" or len(audio) > 1
            or any(stream["codec_name"] != "aac" for stream in audio)
            or not abs(duration - expected_duration) <= 0.5):
        raise ValueError("The shared fragments must assemble into a complete H.264/AAC MP4")
    ffmpeg("-xerror", "-i", str(path), "-map", "0:v:0", "-map", "0:a:0?", "-f", "null", "-")
    return duration


def replace_registry(source, name, data):
    record = f"window.{name} = {json.dumps(data, ensure_ascii=False, separators=(',', ':'))};"
    return re.sub(rf"^window\.{name}\s*=\s*.*;$", lambda _: record, source, flags=re.MULTILINE)


def prepare(args):
    if not re.fullmatch(ID_PATTERN, args.id) or len(args.id) > 72:
        raise ValueError("--id must be an English lowercase slug of at most 72 characters")
    if not args.title.strip() or not args.description.strip():
        raise ValueError("Title and description are required")
    source_path = args.input.resolve(strict=True)
    poster_input = args.poster.resolve(strict=True) if args.poster else source_path
    if not source_path.is_file() or not poster_input.is_file():
        raise ValueError("Video and poster inputs must be files")
    app = read_file("app.js")
    match, rows = case_rows(app)
    previous_case = rows.get(args.id)
    if previous_case and re.search(r'\b"?type"?\s*:\s*"interactive"', previous_case):
        raise ValueError("The ID belongs to an interactive case")
    if bool(previous_case) != args.replace:
        raise ValueError("Use --replace only when replacing an existing video with the same ID")
    registry_sources = {name: read_file(name) for name in set(REGISTRIES.values())}
    data = {name: js_data(registry_sources[file], name) for name, file in REGISTRIES.items()}

    with TemporaryDirectory(prefix="showcase-video-") as work:
        work = Path(work)
        segments = work / "hls"
        segments.mkdir()
        encode = ("-c", "copy") if args.copy_streams else (
            "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-pix_fmt", "yuv420p",
            "-c:v", "libx264", "-preset", "medium", "-crf", "20",
            "-force_key_frames", "expr:gte(t,n_forced*4)", "-sc_threshold", "0",
            "-c:a", "aac", "-b:a", "160k", "-ac", "2",
        )
        ffmpeg("-i", str(source_path), "-map", "0:v:0", "-map", "0:a:0?",
               "-map_metadata", "-1", "-map_chapters", "-1", *encode,
               "-f", "hls", "-hls_time", "4", "-hls_playlist_type", "vod",
               "-hls_flags", "independent_segments", "-hls_segment_type", "fmp4",
               "-hls_fmp4_init_filename", "init.mp4", "-hls_segment_filename",
               "segment-%03d.m4s", "index.m3u8", cwd=segments)
        part_names, playlist_duration = playlist_parts(segments / "index.m3u8")
        output = work / "assembled.mp4"
        total, joined_hash = assemble([segments / name for name in part_names], output)
        duration = round(verify_playback(output, playlist_duration), 3)
        poster = None
        if previous_case and not args.poster:
            poster_path = case_poster(args.id, previous_case)
        else:
            poster = work / "poster.jpg"
            ffmpeg("-i", str(poster_input), "-map", "0:v:0", "-frames:v", "1",
                   "-vf", "scale='min(1280,iw)':-2", "-q:v", "3", "-update", "1", str(poster))
            poster_path = f"assets/posters/{args.id}-{digest(poster)[:12]}.jpg"
        prefix = f"assets/hls/{args.id}-{joined_hash[:12]}"
        playlist = resource(segments / "index.m3u8", f"{prefix}/index.m3u8")
        parts = [resource(segments / name, f"{prefix}/{name}") for name in part_names]
        assets = [playlist, *parts]
        path = video_path(args.id)
        previous_stream = data["STREAM_FILES"].get(path, {})
        data["STREAM_FILES"][path] = {
            "playlist": playlist["path"], "firstResources": [part["path"] for part in parts[:2]],
            "resources": [asset["path"] for asset in assets], "duration": duration,
            "sourceBytes": source_path.stat().st_size, "sourceSha256": digest(source_path),
        }
        data["VIDEO_FILES"][path] = {"bytes": total, "sha256": joined_hash, "parts": parts}
        data["MEDIA_DATA"][args.id] = {"duration": duration}
        # Keep old resources available to already-published references during deployment.
        active_resources = {key for stream in data["STREAM_FILES"].values() for key in stream["resources"]}
        for key in set(previous_stream.get("resources", ())) - active_resources:
            data["STREAM_RESOURCES"].pop(key, None)
        data["STREAM_RESOURCES"].update({asset["path"]: asset for asset in assets})
        card = json.dumps({
            "id": args.id, "category": args.category, "title": args.title.strip(),
            "description": args.description.strip(), "poster": poster_path, "videoPath": path,
        }, ensure_ascii=False)
        body = match[1]
        if previous_case:
            body = body.replace(previous_case, card, 1)
        else:
            body = body.rstrip().removesuffix(",") + f",\n  {card}\n"
        updated_app = app[:match.start(1)] + body + app[match.end(1):]
        display_titles = re.compile(r"^const caseDisplayTitles = \{.*?^\};", re.MULTILINE | re.DOTALL)
        title_entry = re.compile(rf'("{re.escape(args.id)}"\s*:\s*)"(?:[^"\\]|\\.)*"')
        updated_app = display_titles.sub(
            lambda section: title_entry.sub(lambda entry: entry[1] + json.dumps(args.title.strip(), ensure_ascii=False),
                                            section[0]),
            updated_app,
        )

        destination = ROOT / prefix
        destination.mkdir(parents=True, exist_ok=True)
        for asset in assets:
            target = ROOT / asset["path"]
            if target.exists() and digest(target) != asset["sha256"]:
                raise ValueError(f"Refusing to overwrite a different published file: {target}")
            if not target.exists():
                shutil.copyfile(segments / target.name, target)
        if poster:
            cover = ROOT / poster_path
            cover.parent.mkdir(parents=True, exist_ok=True)
            if not cover.exists():
                shutil.copyfile(poster, cover)
            elif digest(cover) != digest(poster):
                raise ValueError(f"Refusing to overwrite a different published cover: {cover}")
        write_text(ROOT / "app.js", updated_app)
        for name, file in REGISTRIES.items():
            registry_sources[file] = replace_registry(registry_sources[file], name, data[name])
        for file, content in registry_sources.items():
            write_text(ROOT / file, content)
    print(f"Prepared {args.id}: {duration:g} seconds, {total:,} shared video bytes")
    assets_to_review = f"{prefix}/ and {poster_path}" if poster else f"{prefix}/"
    print(f"Review app.js, the media indexes and {assets_to_review} before creating a PR.")


def write_text(path, content):
    if path.read_bytes() != content.encode("utf-8"):
        staged = path.with_suffix(path.suffix + ".tmp")
        staged.write_text(content, encoding="utf-8", newline="\n")
        staged.replace(path)


def validate_asset(entry):
    path = ROOT / entry["path"]
    if path.is_symlink() or not path.is_file() or resource(path, entry["path"]) != entry:
        raise ValueError(f"File size or SHA-256 mismatch: {entry['path']}")
    return path


def check_stream(path, data):
    stream = data["STREAM_FILES"].get(path)
    compatible = data["VIDEO_FILES"].get(path)
    if not stream or not compatible:
        raise ValueError(f"{path}: expected both HLS and shared MP4 fallback")
    identifier = Path(path).stem
    directory = rf"assets/hls/{re.escape(identifier)}-[0-9a-f]{{12}}/"
    if not re.fullmatch(directory + r"index\.m3u8", stream["playlist"]):
        raise ValueError(f"{path}: use the generated fMP4 playlist and immutable asset path")
    prefix = stream["playlist"].rsplit("/", 1)[0]
    playlist = data["STREAM_RESOURCES"][stream["playlist"]]
    if playlist["path"] != stream["playlist"]:
        raise ValueError(f"{path}: incorrect playlist resource")
    part_names, duration = playlist_parts(validate_asset(playlist))
    expected = [f"{prefix}/{name}" for name in part_names]
    parts = compatible["parts"]
    if (stream["resources"] != [playlist["path"], *expected]
            or stream["firstResources"] != expected[:2]
            or [part["path"] for part in parts] != expected
            or any(data["STREAM_RESOURCES"][part["path"]] != part for part in parts)
            or sum(part["bytes"] for part in parts) != compatible["bytes"]
            or not re.fullmatch(HASH_PATTERN, compatible["sha256"])
            or not prefix.endswith("-" + compatible["sha256"][:12])):
        raise ValueError(f"{path}: HLS and fallback must reference the same ordered fragments and bytes")
    with TemporaryDirectory(prefix="showcase-playback-check-") as work:
        assembled_path = Path(work) / "assembled.mp4"
        actual = assemble([validate_asset(part) for part in parts], assembled_path)
        if actual != (compatible["bytes"], compatible["sha256"]):
            raise ValueError(f"{path}: assembled MP4 hash mismatch")
        actual_duration = verify_playback(assembled_path, duration)
        media = data["MEDIA_DATA"].get(identifier, {})
        if (not abs(actual_duration - stream["duration"]) <= 0.1
                or (path.startswith("assets/videos/") and media.get("duration") != stream["duration"])):
            raise ValueError(f"{path}: inconsistent runtime duration")
    print(f"Verified HLS, MP4 fallback, SHA-256 and decoding: {path}")


def check(base):
    names = ("app.js", *sorted(set(REGISTRIES.values())))
    old = {file: read_file(file, base) for file in names}
    current = {file: read_file(file) for file in names}
    before = {name: js_data(old[file], name) for name, file in REGISTRIES.items()}
    after = {name: js_data(current[file], name) for name, file in REGISTRIES.items()}
    published = catalog_paths(current["app.js"])
    required = published - catalog_paths(old["app.js"])
    changed_files = set(subprocess.check_output([
        "git", "diff", "--no-renames", "--name-only", "-z", base, "--", "assets",
    ], cwd=ROOT).decode("utf-8").split("\0"))
    changed_files.update(subprocess.check_output([
        "git", "ls-files", "--others", "--exclude-standard", "-z", "--", "assets",
    ], cwd=ROOT).decode("utf-8").split("\0"))
    for name in ("STREAM_FILES", "VIDEO_FILES"):
        old_index, new_index = before[name], after[name]
        required.update(path for path in set(old_index) | set(new_index)
                        if old_index.get(path) != new_index.get(path)
                        and (path in published or path in new_index))
    old_resources, new_resources = before["STREAM_RESOURCES"], after["STREAM_RESOURCES"]
    changed_resources = changed_files | {
        key for key in set(old_resources) | set(new_resources)
        if old_resources.get(key) != new_resources.get(key)
    }
    declared = {}
    for path, stream in after["STREAM_FILES"].items():
        for asset in stream["resources"]:
            declared.setdefault(asset, set()).add(path)
    for asset in changed_resources:
        if asset.startswith("assets/hls/"):
            if asset in declared:
                required.update(declared[asset])
            elif asset in new_resources or (asset in changed_files and (ROOT / asset).is_file()):
                raise ValueError(f"Unregistered HLS asset: {asset}")
        if (re.fullmatch(r"assets/(?:videos|ai-video/videos|aigc/video)/.*\.(?:mp4|mov|webm|part)", asset)
                and (ROOT / asset).is_file()):
            raise ValueError(f"Publish video assets through the shared fMP4 workflow: {asset}")
    _, old_rows = case_rows(old["app.js"])
    _, new_rows = case_rows(current["app.js"])
    for identifier, row in new_rows.items():
        if row == old_rows.get(identifier) or video_path(identifier) not in required:
            continue
        card = json.loads(row)
        poster = card["poster"]
        old_row = old_rows.get(identifier)
        retained = old_row is not None and poster == case_poster(identifier, old_row)
        poster_file = ROOT / poster.split("?", 1)[0]
        new_cover = re.fullmatch(rf"assets/posters/{re.escape(identifier)}-[0-9a-f]{{12}}\.jpg", poster)
        if (card["videoPath"] != video_path(identifier) or card["category"] not in CATEGORIES
                or not card["title"].strip() or not card["description"].strip()
                or not poster_file.is_file() or poster_file.is_symlink()
                or (not retained and (not new_cover or not poster.endswith("-" + digest(poster_file)[:12] + ".jpg")))):
            raise ValueError(f"Invalid video card or cover: {identifier}")
    for path in sorted(required):
        check_stream(path, after)
    print(f"Video publication check passed ({len(required)} changed videos).")


def main():
    parser = ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest="command", required=True)
    create = commands.add_parser("prepare", help="Generate one business case video and its website entries")
    create.add_argument("--input", type=Path, required=True)
    create.add_argument("--id", required=True)
    create.add_argument("--title", required=True)
    create.add_argument("--description", required=True)
    create.add_argument("--category", choices=CATEGORIES, required=True)
    create.add_argument("--poster", type=Path, help="Optional cover image. Defaults to the first frame.")
    create.add_argument("--replace", action="store_true", help="Replace the existing case with this ID.")
    create.add_argument("--copy-streams", action="store_true",
                        help="Repackage compatible H.264/AAC without re-encoding. Uses existing keyframes.")
    verify = commands.add_parser("check", help="Validate video additions and changes compared to a Git base")
    verify.add_argument("--base", required=True)
    args = parser.parse_args()
    try:
        if args.command == "prepare":
            prepare(args)
        else:
            check(args.base)
    except (OSError, ValueError, KeyError, subprocess.CalledProcessError) as error:
        parser.exit(1, f"Video publication: {error}\n")


if __name__ == "__main__":
    main()
