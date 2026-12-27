#!/usr/bin/env bash
# Assemble the four continuous camera moves and mix the two ElevenLabs stems
# against sounds players actually hear in the camp and on the expedition.
set -eu
d=${1:?working directory}
s=scripts/opening
a=public/audio
ffmpeg -v error -y -filter_complex_threads 1 \
 -threads 1 -i "$d/pass0.mp4" -threads 1 -i "$d/pass1.mp4" \
 -threads 1 -i "$d/pass2.mp4" -threads 1 -i "$d/pass3.mp4" \
 -threads 1 -i "$d/ident.mkv" -threads 1 -i "$d/end.mov" \
 -i "$s/voice.mp3" -i "$s/water.mp3" -i "$a/still-water.mp3" -i "$a/fern-birds.mp3" \
 -i "$a/stone-heave.mp3" -i "$a/fx-starfall.mp3" -i "$a/contact-thump.mp3" \
 -stream_loop 2 -i "$a/amb-cave.mp3" -i "$a/tt-paint_drop_01.mp3" \
 -filter_complex '
 [4:v]split=2[a][b];[a]crop=1200:1000:0:0,format=rgb24[top];
 [b]crop=1200:1000:0:1000,extractplanes=g[alpha];
 [top][alpha]alphamerge,scale=960:800:flags=lanczos[logo];
 [0:v]eq=brightness=-.034:saturation=.92[shore];
 [shore][logo]overlay=x=(W-w)/2:y=37:eof_action=pass:format=rgb,format=yuv420p,fade=in:n=10,fade=out:s=174:n=6[camp];
 [1:v]fade=in:n=6,fade=out:s=102:n=6[ring];
 [2:v]fade=in:n=6,fade=out:s=99:n=6[court];
 [3:v]fade=in:n=6,fade=out:start_time=1.5:duration=4.25:color=0x030916[dawn];
 [camp][ring][court][dawn]concat=n=4:v=1:a=0[road];
 [5:v]setpts=PTS-STARTPTS+14.7/TB[card];
 [road][card]overlay=(W-w)/2:(H-h)/2:format=yuv420:eof_action=repeat,setsar=1,format=yuv420p[picture];
 [6:a]aresample=48000,asplit=2[TT][Z];
 [TT]atrim=end=1.90,asetpts=PTS-STARTPTS,afade=out:st=1.76:d=0.11,adelay=2180:all=1[games];
 [Z]atrim=start=2.19,asetpts=PTS-STARTPTS,adelay=15450:all=1[title];
 [games][title]amix=inputs=2:normalize=0,aecho=.92:.88:92|211|405:.22|.12|.055,volume=1.66[v];
 [7:a]volume=.31,afade=out:st=3.1:d=0.9,adelay=180:all=1[glint];
 [8:a]atrim=end=19.2,afade=in:d=0.58,afade=out:st=3.75:d=2.6,volume=.235[water];
 [9:a]atrim=end=8,afade=in:d=0.8,afade=out:st=5:d=3,volume=.3[birds];
 [10:a]asplit=2[stone][sands];
 [stone]volume=.89,adelay=5470:all=1[heave];
 [sands]asetrate=33500,aresample=48000,volume=.85,adelay=12230:all=1[sand];
 [11:a]asetrate=31500,aresample=48000,volume=.38,adelay=14800:all=1[star];
 [12:a]asetrate=27400,aresample=48000,volume=.45,aecho=.87:.8:69|182|370:.25|.17|.09,adelay=9390:all=1[hit];
 [13:a]atrim=end=13,afade=in:d=2.7,afade=out:st=9.4:d=3.6,volume=.28,adelay=6100:all=1[air];
 [14:a]volume=5,adelay=4130:all=1[drop];
 [water][birds][v][glint][heave][sand][star][hit][air][drop]amix=inputs=10:duration=first:normalize=0,
 highpass=f=35,alimiter=limit=.89:level=0:latency=1,afade=out:st=18.45:d=0.72[audio]
 ' -map '[picture]' -map '[audio]' -c:v libx264 -threads 2 -preset fast -crf 18 -maxrate 5000k -bufsize 7500k \
 -profile:v high -level:v 4.1 -r 30 -pix_fmt yuv420p -g 60 -c:a aac -ac 2 -ar 48000 -b:a 160k \
 -metadata title="Zero Point: Recalled" -metadata artist="TT Games" -movflags +faststart "$2"
