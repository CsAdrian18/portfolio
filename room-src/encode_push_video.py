# Headless Blender 5.x VSE encoder for Portfolio v8 ("Adrian's Room")
# Encodes room-src/build/path/f000.png..f047.png into MP4 (H.264) & WebM (VP9) in public/room/
#
# Usage:
#   blender --background --factory-startup --python room-src/encode_push_video.py

import bpy
import json
import os
import sys
import time

HERE = os.path.dirname(os.path.abspath(__file__))
PATH_DIR = os.path.join(HERE, "build", "path")
PUB_ROOM = os.path.abspath(os.path.join(HERE, "..", "public", "room"))
os.makedirs(PUB_ROOM, exist_ok=True)

meta_path = os.path.join(PATH_DIR, "path.json")
if not os.path.exists(meta_path):
    raise FileNotFoundError(f"Missing {meta_path} — run build_room.py -- path first.")

with open(meta_path, "r", encoding="utf-8") as f:
    meta = json.load(f)

N = int(meta.get("frames", 48))
FPS = int(meta.get("fps", 24))
RES = int(meta.get("res", 1080))

frame_files = [f"f{i:03d}.png" for i in range(N)]
for fn in frame_files:
    fp = os.path.join(PATH_DIR, fn)
    if not os.path.exists(fp):
        raise FileNotFoundError(f"Missing rendered frame: {fp}")


def encode_sequence(files_ordered, out_filepath, container_fmt, video_codec):
    t0 = time.time()
    bpy.ops.wm.read_factory_settings(use_empty=True)
    sc = bpy.context.scene

    sc.render.resolution_x = RES
    sc.render.resolution_y = RES
    sc.render.resolution_percentage = 100
    sc.render.fps = FPS
    sc.frame_start = 1
    sc.frame_end = len(files_ordered)

    # Color management: frames are already AgX display-baked PNGs, so pass through sRGB cleanly!
    sc.display_settings.display_device = "sRGB"
    sc.view_settings.view_transform = "Standard"
    sc.view_settings.look = "None"
    sc.view_settings.exposure = 0.0
    sc.view_settings.gamma = 1.0

    if not sc.sequence_editor:
        sc.sequence_editor_create()

    seq_Container = getattr(sc.sequence_editor, "strips", None)
    if seq_Container is None:
        seq_Container = sc.sequence_editor.sequences

    strip = seq_Container.new_image(
        name="PushSeq",
        filepath=os.path.join(PATH_DIR, files_ordered[0]),
        channel=1,
        frame_start=1,
    )
    for fn in files_ordered[1:]:
        strip.elements.append(fn)
    strip.frame_final_duration = len(files_ordered)
    if hasattr(strip, "colorspace_settings"):
        strip.colorspace_settings.name = "sRGB"

    sc.render.use_sequencer = True
    if hasattr(sc.render.image_settings, "media_type"):
        sc.render.image_settings.media_type = "VIDEO"
    else:
        sc.render.image_settings.file_format = "FFMPEG"

    ff = sc.render.ffmpeg
    ff.format = container_fmt
    ff.codec = video_codec
    ff.constant_rate_factor = "MEDIUM"
    ff.ffmpeg_preset = "GOOD"
    ff.gopsize = 12
    ff.audio_codec = "NONE"
    if hasattr(ff, "use_max_b_frames"):
        ff.use_max_b_frames = False

    sc.render.filepath = out_filepath
    bpy.ops.render.render(animation=True)
    kb = os.path.getsize(out_filepath) / 1024.0
    print(f"ENCODED {out_filepath} ({kb:.1f} KB) in {time.time() - t0:.1f}s")


# Forward push-in (chair -> monitor) & reverse push-out (monitor -> chair) in both H.264 MP4 and VP9 WebM
encode_sequence(frame_files, os.path.join(PUB_ROOM, "push-in.mp4"), "MPEG4", "H264")
encode_sequence(list(reversed(frame_files)), os.path.join(PUB_ROOM, "push-out.mp4"), "MPEG4", "H264")
encode_sequence(frame_files, os.path.join(PUB_ROOM, "push-in.webm"), "WEBM", "WEBM")
encode_sequence(list(reversed(frame_files)), os.path.join(PUB_ROOM, "push-out.webm"), "WEBM", "WEBM")

print("ALL_PUSH_VIDEOS_ENCODED_OK")
sys.exit(0)
