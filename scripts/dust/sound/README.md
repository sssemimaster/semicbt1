# Dust of Mind 음악 만들기

보스 배경음악, 마지막 보스 연출음, 장면 음악을 다시 만들 때 쓰는 스크립트. 결과는 `game/dust/audio/`에 저장됨. 그 밖의 소리는 `scripts/dust/game.html`의 `au`가 냄.

## 음원 출처

- VSCO 2 Community Edition, https://github.com/sgossner/VSCO-2-CE (CC0 1.0)
- 징(gong)은 같은 저장소의 `VSCO 1 Percussion/varMetal/Gong/`
- 연출음: `rin` 마지막 보스 등장, `rimp` 타격, `roff` 화면 끄기, `rend` 마무리
- 장면 음악: `title` 첫 화면, `night` 도입부와 보스전 전 구역, `hub_a`~`hub_c` 관제실(정화한 구역 수에 따라 겹침). `score_scene.py`로 만듦
- 화면을 끌 때마다 바뀌는 곡: `e1`~`e5` (같은 악기 녹음, 단계마다 반음 위·빠르기 104→146)

## 만드는 법

1. 악기 녹음 받기: `git clone --depth 1 https://github.com/sgossner/VSCO-2-CE vsco-2-ce`, 환경 변수 `VSCO`에 그 폴더 지정
2. `python smp.py` 녹음의 실제 음높이 측정(`tune.json`)
3. `python score.py` 전체, `python score.py b3` 한 곡만. 장면 음악은 `python score_scene.py title night hub`(곡 이름을 꼭 지정. 생략하면 쓰지 않는 곡까지 만들어 보스곡을 덮어씀)
4. 곡을 바꾸면 `game.html`의 `AV` 값을 올림(이전 파일이 캐시에 남지 않게)

필요한 것: Python, numpy, scipy, ffmpeg(libmp3lame).
