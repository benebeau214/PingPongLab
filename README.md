# PingPongLab

탁구 전형, 그립, 고민과 예산 등급을 바탕으로 블레이드와 러버 조합을 추천하는 React 앱입니다.

## 로컬 실행

Node.js 20 이상과 npm을 사용합니다.

```powershell
npm.cmd install
npm.cmd run dev
```

개발 서버는 `http://localhost:3000`에서 열립니다.

## 검증과 빌드

```powershell
npm.cmd run check
npm.cmd run preview
```

개별 명령은 `lint`, `test`, `build`, `clean`입니다. `clean`은 Windows, macOS, Linux에서 동일하게 동작합니다.

## 배포

빌드 결과물은 `dist`에 생성됩니다. React Router의 직접 URL 접근을 지원하도록 다음 fallback이 포함되어 있습니다.

- Netlify 계열: `public/_redirects`
- Vercel: `vercel.json`
- GitHub Pages 등 404 fallback 호스팅: 빌드 시 생성되는 `dist/404.html`

다른 정적 호스팅에서는 존재하지 않는 경로를 `/index.html`로 돌려주는 SPA fallback을 설정하세요.

## 데이터와 점수

제품 가격은 실판매가가 아닌 `입문 가성비`, `중급 밸런스`, `하이엔드`의 상대 등급으로만 관리합니다. 판매가는 러버 두께, 그립, 판매처와 할인 시점에 따라 달라질 수 있습니다.

추천 결과의 `적합도 점수`와 장비 스탯은 PingPongLab 내부 비교 지표이며 확률이나 공인 시험 수치가 아닙니다.
