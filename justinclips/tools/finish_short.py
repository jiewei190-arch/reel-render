#!/usr/bin/env python3
"""finish_short.py: mix + master + mux a Justin clips Short whose project lives at whatif/aitrends-2d-studio/projects/<slug>.

    python3 justinclips/tools/finish_short.py <slug>

Same mix stage as build_short.py (audio/mix.py, then a measured second pass: exact gain to -14 LUFS integrated and a true-peak
limiter so TP <= -1 dBTP), muxed with -c:v copy and -t = the silent video's length -> justinclips/shorts/<slug>/video.mp4 + video.sha256,
then contact_sheet.py on the final file. Run from the repo root."""
import hashlib, json, os, subprocess, sys

slug = sys.argv[1]; root = os.getcwd(); kit = os.path.join(root, 'whatif/aitrends-2d-studio'); rel = f'projects/{slug}'; proj = os.path.join(kit, rel)
short = os.path.join(root, 'justinclips/shorts', slug); os.makedirs(short, exist_ok=True)

def sh(c, cwd=None): print('$', ' '.join(c), flush=True); subprocess.run(c, cwd=cwd, check=True)
def loud(p):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'loudnorm=print_format=json', '-f', 'null', '-'], capture_output=True, text=True)
    j = json.loads(r.stderr[r.stderr.rindex('{'):r.stderr.rindex('}') + 1]); return float(j['input_i']), float(j['input_tp'])

silent = os.path.join(proj, 'build/video_silent.mp4')
vdur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', silent]))
sh([sys.executable, 'audio/mix.py', '--project', rel], cwd=kit)
mixw = os.path.join(proj, 'build/mix.wav'); I, TP = loud(mixw); print(f'mix.py: {I:.2f} LUFS, TP {TP:.2f}')
fin = os.path.join(proj, 'build/master.wav')
for lim in (0.80, 0.70, 0.60):
    g = -14.0 - I
    sh(['ffmpeg', '-y', '-v', 'error', '-i', mixw, '-af', f'volume={g:.2f}dB,alimiter=limit={lim}:attack=1:release=60:level=disabled', '-ar', '48000', fin])
    I2, TP2 = loud(fin)
    if abs(I2 + 14) > 0.15:   # limiter ate loudness: re-gain once
        sh(['ffmpeg', '-y', '-v', 'error', '-i', mixw, '-af', f'volume={g - (I2 + 14):.2f}dB,alimiter=limit={lim}:attack=1:release=60:level=disabled', '-ar', '48000', fin]); I2, TP2 = loud(fin)
    print(f'master (limit {lim}): {I2:.2f} LUFS, TP {TP2:.2f}')
    if TP2 <= -1.2: break
out = os.path.join(short, 'video.mp4')
sh(['ffmpeg', '-y', '-v', 'error', '-i', silent, '-i', fin, '-map', '0:v:0', '-map', '1:a:0', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-t', f'{vdur:.3f}', '-movflags', '+faststart', out])
I3, TP3 = loud(out); h = hashlib.sha256(open(out, 'rb').read()).hexdigest()
open(os.path.join(short, 'video.sha256'), 'w').write(f'{h}  video.mp4\n')
pr = json.loads(subprocess.check_output(['ffprobe', '-v', 'error', '-count_frames', '-select_streams', 'v:0', '-show_entries', 'stream=nb_read_frames,width,height,r_frame_rate', '-show_entries', 'format=duration,size', '-of', 'json', out]))
qc = {'lufs_i': round(I3, 2), 'true_peak_dbtp': round(TP3, 2), 'sha256': h, **pr['streams'][0], **pr['format']}
json.dump(qc, open(os.path.join(proj, 'build/qc.json'), 'w'), indent=1); print('QC', json.dumps(qc))
sh([sys.executable, 'justinclips/tools/contact_sheet.py', out, os.path.join(proj, 'story/shots.json'), os.path.join(short, 'contact_sheet.png')], cwd=root)
