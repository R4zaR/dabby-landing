"""Copies the real app's screen styles into assets/app-ui.css, so the phones on
the website match Dabby. Run again after changing the app's look:
    python3 assets/build-app-ui.py ../Dabby-Android/src/App.css
"""
import pathlib, re, sys
NAMES = '''header header-icon gear-btn main-screen start-section start-btn start-text selected-times time-badge
heat-badge cool-badge selected-name divider presets-section section-title presets-list preset-card preset-top
preset-info preset-emoji preset-name preset-temp preset-times time-chip heat-chip cool-chip preset-desc home-btn
timer-screen timer-header preset-label phase-indicator phase-icon phase-text timer-container timer-svg time-display
phase-steps step step-arrow skip-cool-btn done-overlay stars-container star rocket-wrap rocket-emoji liftoff-text
cleaning-bottom-pin cleaning-prompt-card cleaning-prompt-title cleaning-prompt-btns cleaning-continue-btn
cleaning-skip-btn cleaning-overlay cleaning-screen cleaning-progress-dots cleaning-dot cleaning-anim-wrap
cleaning-step-emoji anim-swab anim-drop anim-sparkle cleaning-step-num cleaning-step-title cleaning-step-tip
cleaning-next-btn'''.split()
css = re.sub(r'/\*.*?\*/', '', pathlib.Path(sys.argv[1]).read_text(), flags=re.S)
frames = dict(re.findall(r'(@keyframes [\w-]+) (\{(?:[^{}]*\{[^{}]*\})*[^{}]*\})', css))
css = re.sub(r'@[\w-]+[^{;]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}', '', css)
out = []
for sel, body in re.findall(r'([^{}]+)\{([^{}]*)\}', css):
    keep = [s.strip() for s in sel.split(',') if (c := re.findall(r'\.([\w-]+)', s)) and c[0] in NAMES and ':' not in s]
    if keep: out.append(', '.join('.ui ' + s for s in keep) + ' {' + re.sub(r'\s+', ' ', body) + '}')
text = '\n'.join(out)
text += ''.join(f'\n{n} {re.sub(chr(92) + "s+", " ", b)}' for n, b in frames.items() if re.search(rf'\b{n.split()[1]}\b', text))
# iPhone safe areas, since the picture of the phone has none of its own
text = text.replace('env(safe-area-inset-top)', '47px').replace('env(safe-area-inset-bottom)', '34px')
pathlib.Path(__file__).with_name('app-ui.css').write_text('/* Generated from the app by build-app-ui.py. Do not edit. */\n' + text + '\n')
