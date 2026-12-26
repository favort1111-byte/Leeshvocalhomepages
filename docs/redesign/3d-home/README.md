# 3D 첫 화면 시안 (2026-12-26, 미리보기만)

앞이 열린 3D 학원 건물. 방을 누르면 카메라가 들어가고 메뉴 카드가 열림. 실제 홈페이지에는 넣지 않음.

- `index.html` 화면 · `world.js` 건물 (three.js r128, 모두 코드로 만든 도형) · `app.js` 조작
- 올릴 때 같이 넣을 파일: `gmarket.woff` = `assets/fonts/GmarketSansMedium.woff`, `img/` = `assets/img/blog/`의 sign · entrance · hallway · room-2 · booth-1 · chall · outside · results-board-2026-11 (webp)
- 3D가 안 되는 기기는 층별 안내 메뉴만 보임
- 블록판 (2026-12-26): 거친 픽셀 효과는 원장님이 "어지럽다 · 화질이 깨진 것 같다" → 뺌(커밋 기록에 남음). 네모난 사람 · 나무 · 구름은 살리고 화면은 또렷하게. `buildWorld(THREE, true)` = 블록, 오른쪽 위 "둥글게 / 블록으로"로 비교
