#!/usr/bin/env bash
# Reproduce the cut from the user's 24 fps, 48 kHz source. Requires ffmpeg.
set -euo pipefail
in="${1:?Pass the original MP4 file as argument}"
mkdir -p public/images public/videos
ffmpeg -v error -y -ss 9.42 -i "$in" -frames:v 1 -quality 96 public/images/ignition.webp
# Playback starts at frame 0, then loops from frame 189. Last 12 frames
# dissolve into frames 177-188, both with the car idling, no bursts.
ffmpeg -v error -y -i "$in" -i "$in" -filter_complex \
  "[0:v]split[full][tail];[tail]trim=start_frame=177:end_frame=190,setpts=PTS-STARTPTS,fps=24[b];[full]fps=24[f];[f][b]xfade=transition=fade:duration=0.5:offset=9.5,format=yuv420p[v];[0:a]atrim=0:10[a1];[1:a]atrim=7.375:8.25,asetpts=PTS-STARTPTS[a2];[a1][a2]acrossfade=d=0.5,afade=t=in:d=0.12[s]" \
  -map '[v]' -map '[s]' -t 10 -c:v libx264 -preset slow -crf 17 -force_key_frames 7.875 -c:a aac -b:a 160k -movflags +faststart public/videos/ignition.mp4
