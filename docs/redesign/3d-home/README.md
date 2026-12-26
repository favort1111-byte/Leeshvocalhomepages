# 3D 첫 화면 시안 (2026-12-26, 미리보기만)

앞이 열린 3D 학원 건물. 방을 누르면 카메라가 들어가고 메뉴 카드가 열림. 실제 홈페이지에는 넣지 않음.

- `index.html` 화면 · `world.js` 건물 (three.js r128, 모두 코드로 만든 도형) · `app.js` 조작
- 올릴 때 같이 넣을 파일: `gmarket.woff` = `assets/fonts/GmarketSansMedium.woff`, `img/` = `assets/img/blog/`의 sign · entrance · hallway · room-2 · booth-1 · chall · outside · results-board-2026-11 (webp)
- 3D가 안 되는 기기는 층별 안내 메뉴만 보임
- 픽셀판 (2026-12-26 원장님 "픽셀화시켜볼래?"): 처음 화면은 픽셀, 오른쪽 위 "부드럽게 / 픽셀로"로 바꿔 봄. `buildWorld(THREE, true)` = 네모난 사람 · 나무 · 구름, `app.js` makePost = 작게 그린 뒤 테두리 + 정해진 52색. 글꼴 `galmuri.woff2` = npm galmuri 2.40.3 Galmuri11-Bold (SIL OFL 1.1, `galmuri-LICENSE.txt` 같이 올림)
