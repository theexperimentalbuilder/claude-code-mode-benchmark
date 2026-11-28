"""Record one benchmark run unattended.
Usage: python rec.py <task> <on|off> [tag]
Opens a mintty window running run.sh, records that window with ffmpeg (gdigrab hwnd),
waits until Claude's session log shows the final answer, then stops recording and closes the window.
"""
import glob, json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.abspath(__file__))
PROJ = os.path.expanduser("~/.claude/projects/D--Code-yt-codemode-flask")
task, mode = sys.argv[1], sys.argv[2]
tag = sys.argv[3] if len(sys.argv) > 3 else time.strftime("%H%M%S")
title = f"REC-{task}-{mode}-{tag}"
out = os.path.join(ROOT, "rec", f"{task}-{mode}-{tag}.mp4")
os.makedirs(os.path.dirname(out), exist_ok=True)
MAX_S = 15 * 60

def ps(cmd):
    return subprocess.run(["powershell", "-NoProfile", "-Command", cmd], capture_output=True, text=True).stdout.strip()

def hwnd_pid():
    o = ps(f"Get-Process mintty -EA SilentlyContinue | ? {{$_.MainWindowTitle -like '{title}*'}} | select -First 1 | % {{ \"$($_.MainWindowHandle) $($_.Id)\" }}")
    return tuple(int(x) for x in o.split()) if o else (None, None)

before = set(glob.glob(os.path.join(PROJ, "*.jsonl")))
t0 = time.time()
subprocess.Popen(["C:/Program Files/Git/usr/bin/mintty.exe", "-t", title, "-s", "110,32", "-o", "FontHeight=14",
                  "-o", "Font=Cascadia Mono", "-e", "/usr/bin/bash", "-lc", f"cd /d/Code/yt-codemode && ./run.sh {task} {mode}; sleep 600"])
hwnd = pid = None
for _ in range(40):
    hwnd, pid = hwnd_pid()
    if hwnd: break
    time.sleep(0.25)
if not hwnd: sys.exit("window not found")
ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "gdigrab", "-framerate", "30", "-i", f"hwnd={hwnd}",
                       "-vf", "pad=ceil(iw/2)*2:ceil(ih/2)*2", "-c:v", "libx264", "-preset", "veryfast", "-crf", "18",
                       "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)

def session_done(path):
    """Finished = last meaningful record is an assistant message with stop_reason end_turn, quiet for 6s."""
    try:
        recs = [json.loads(l) for l in open(path, encoding="utf8") if l.strip()]
    except Exception:
        return False
    msgs = [r for r in recs if r.get("type") in ("user", "assistant")]
    if not msgs or msgs[-1]["type"] != "assistant": return False
    if (msgs[-1].get("message") or {}).get("stop_reason") != "end_turn": return False
    return time.time() - os.path.getmtime(path) > 6

import ctypes
def post_chars(s):
    """Type into the mintty window without focusing it (WM_CHAR via PostMessage)."""
    for ch in s:
        ctypes.windll.user32.PostMessageW(hwnd, 0x0102, ord(ch), 0); time.sleep(0.15)

DISMISS = os.environ.get("REC_DISMISS")  # e.g. "3\r" to answer a one-time popup after the answer
status, sess = "timeout", None
while time.time() - t0 < MAX_S:
    time.sleep(2)
    new = set(glob.glob(os.path.join(PROJ, "*.jsonl"))) - before
    if new:
        sess = max(new, key=os.path.getmtime)
        if session_done(sess): status = "done"; break
    elif time.time() - t0 > 45 and status != "stuck":
        status = "stuck"  # no session log after 45s: probably a prompt waiting on screen
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "gdigrab", "-i", f"hwnd={hwnd}", "-frames:v", "1",
                        os.path.join(ROOT, "rec", f"stuck-{tag}.png")])
        print("STUCK", os.path.join(ROOT, "rec", f"stuck-{tag}.png"), flush=True)
if DISMISS and status == "done":
    time.sleep(2); post_chars(DISMISS.encode().decode("unicode_escape")); time.sleep(2)
time.sleep(3)  # let the viewer read the final answer
ff.communicate(b"q", timeout=30)
subprocess.run(["taskkill", "/F", "/T", "/PID", str(pid)], capture_output=True)
print(json.dumps(dict(status=status, video=out, session=sess and os.path.basename(sess), secs=round(time.time() - t0))))
