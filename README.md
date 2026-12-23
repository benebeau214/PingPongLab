# PingPongLab

탁구 플레이 성향, 그립, 구력, 고민, 예산을 바탕으로 블레이드와 러버 조합을 분석하고 추천하는 React 앱입니다. 제품 도감에서 장비를 살펴보고, 조합을 비교하거나 찜하고, 진단 조건을 링크로 공유할 수 있습니다.

## 링크

- 서비스: [PingPongLab](https://ping-pong-lab-five.vercel.app/)
- YouTube 시연 영상: [YouTube에서 보기](https://youtu.be/hwxqQsCgVDM)

## 주요 기능

- 4단계 진단으로 블레이드·포핸드 러버·백핸드 러버 추천
- 셰이크핸드, 일본식 펜홀더, 중국식 펜홀더별 장비 구성 지원
- 롱핌플, 숏핌플, 미들핌플, 안티 러버 등 이질 러버 조건 반영
- 제품 도감, 조합 비교, 찜 목록, 진단 기록
- 선택한 예산 범위에 맞춘 추천 및 조합별 예상 가격 합계
- 진단 조건 공유 링크

일본식 펜홀더는 러버 한 장을 기준으로 추천하며, 다른 그립은 러버 두 장을 기준으로 계산합니다.

## 요구 사항

- Node.js 20 이상
- npm

## 로컬 실행

PowerShell에서 프로젝트 폴더로 이동한 뒤 실행합니다.

```powershell
npm install
npm run dev
```

개발 서버는 `http://localhost:3000`에서 열립니다.

## 검증 및 빌드

```powershell
npm run check
```

`check`는 TypeScript 타입 검사, 테스트, 프로덕션 빌드를 순서대로 실행합니다. 개별 명령은 다음과 같습니다.

```powershell
npm run typecheck
npm test
npm run build
npm run preview
```

`npm run lint`는 현재 `typecheck`의 호환용 별칭입니다. `npm run clean`은 생성된 빌드 산출물을 정리합니다.

## 데이터와 추천 기준

블레이드와 러버 데이터는 `src/data/blades.json`, `src/data/rubbers.json`에서 관리합니다. 제품별 `priceTag`는 대략적인 참고 가격이며, 예산 구간과 추천 결과의 합계 계산에 사용됩니다. 예산 범위는 제품 가격 태그를 기준으로 계산되고, 그 범위에 맞지 않는 조합은 추천에서 제외됩니다. 하이엔드 예산은 상한 기준이며 별도의 하한은 없습니다.

실제 판매가는 판매처, 러버 두께, 손잡이 형식, 할인 시점에 따라 달라질 수 있습니다. 표시 가격은 실시간 판매가를 보장하지 않습니다.

적합도 점수와 스피드·스핀·컨트롤·안정성·홀드감 스탯은 PingPongLab 자체 비교 지표입니다. 확률이나 공인 시험 수치가 아닙니다.

## 저장 데이터

앱은 계정이나 백엔드 저장소를 사용하지 않습니다. 진단 조건, 비교 목록, 찜 목록, 진단 기록은 브라우저의 `localStorage`에 저장되고, 추천 결과는 진단 조건으로 다시 계산됩니다. 공유 링크에는 진단 조건이 URL 쿼리로 포함됩니다. 저장 형식이 변경되면 이전 버전의 데이터를 새 형식으로 마이그레이션합니다. 브라우저 저장 공간을 사용할 수 없는 경우 데이터가 유지되지 않을 수 있습니다.

## 배포

서비스는 Vercel에 배포되어 있습니다: [PingPongLab](https://ping-pong-lab-five.vercel.app/).
`vercel.json`은 React Router 경로에 직접 접근할 때도 앱이 열리도록 모든 경로를 `/index.html`로 재작성합니다. 로컬 프로덕션 빌드는 `npm run build`로 실행하며 결과물은 `dist`에 생성됩니다.
