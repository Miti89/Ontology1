# 비공개 정리 리포트 (GitHub Pages 배포용)

모든 데이터는 `data/payload.js` 안에 AES-256-GCM으로 암호화되어 있으며, 평문 원본 파일은 포함되어 있지 않습니다.

## 배포 방법
1. 이 폴더 안의 모든 파일(`index.html`, `robots.txt`, `css`, `js`, `data` 등)을 GitHub 저장소 최상단에 올립니다.
2. 저장소 **Settings → Pages → Branch: `main` / `/ (root)` → Save**를 누릅니다.
3. 생성된 페이지 주소로 접속해 설정한 비밀번호를 입력하면 **쉬운 보기**로 열리며, 상단 스위치로 **전문가 모드**로 전환할 수 있습니다.
