# Dust of Mind 소리 만들기

게임의 배경음악과 효과음을 다시 만들 때 쓰는 스크립트. 결과는 `game/dust/audio/`에 저장됨.

1. 녹음 받기: `git clone --depth 1 https://github.com/sgossner/VSCO-2-CE vsco-2-ce`, `npm pack game-sound-effects@0.2.6` 후 풀기
2. 환경 변수: `VSCO`(위 폴더), `GAMESFX`(`package/public/sounds` 폴더)
3. `python smp.py` 악기 녹음의 실제 음높이 측정(`tune.json`)
4. `python score.py` 배경음악, `python sfx.py` 효과음(`sfxmap.json`은 `scripts/dust/game.html`의 `SM`에 넣음), `python amb.py` 바탕 소리
5. 소리를 바꾸면 `game.html`의 `AV` 값을 올림(이전 파일이 캐시에 남지 않게)

필요한 것: Python, numpy, scipy, ffmpeg(libmp3lame). 사용한 녹음 목록은 `used.json`.
