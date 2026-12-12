# 그린바이오소재과학 홈페이지 (정적 사이트)

`www.greenbioms.com` 의 정적 버전입니다. Wix 없이 GitHub → Cloudflare Pages 로 서비스합니다.
빌드 과정이 없고, 이 폴더의 파일이 그대로 웹 루트가 됩니다.

## 구조

```
/
├─ index.html                     홈 (히어로 · 취급 소재 14종 · 장비 안내 · 파트너 · WHY · PROCESS · CTA)
├─ handled-items/index.html       취급 품목 전체 43종 (카테고리 필터)
├─ lab-equipment/index.html       실험실 장비 29종 (카테고리 필터)
├─ inquiry-services-page/index.html  견적·기술 문의 (3종 서비스 + 문의 양식)
├─ 404.html
├─ sitemap.xml · robots.txt
├─ _redirects · _headers          Cloudflare Pages 설정
├─ favicon.png · apple-touch-icon.png
└─ assets/
   ├─ css/style.css
   ├─ js/app.js                   메뉴 · 필터 · 문의 양식
   └─ img/                        로고, 히어로/파트너 사진, 품목 이미지(43종), og-image.png
```

모든 페이지는 순수 HTML입니다. 품목 목록은 HTML에 직접 들어 있어 자바스크립트가 없어도 보입니다
(필터와 모바일 메뉴만 JS).

## 품목 수정·추가

`assets/js/data.js` 같은 데이터 파일이 아니라 HTML 안에 카드가 직접 들어 있습니다.
한 품목은 아래 블록 하나입니다. 새 품목은 원하는 위치(그룹·순서)에 복사해 넣고,
이미지는 `assets/img/items/` 에 넣으면 됩니다.

```html
<article class="item" data-group="material" data-cat="2차전지 소재">
  <div class="item__body">
    <p class="item__cat">2차전지 소재</p>
    <h3 class="item__name">양극재</h3>
    <p class="item__spec">분말 · NCM · LFP · LMFP · 단결정 하이니켈</p>
    <p class="item__desc">설명 문장…</p>
  </div>
  <div class="item__thumb">
    <img src="/assets/img/items/cathode-material.webp" alt="…" width="264" height="264" loading="lazy">
  </div>
</article>
```

- `data-group` 은 `material`(2차전지 소재) 또는 `equipment`(실험실 장비)입니다.
- `data-cat` 은 필터 칩과 맞춰야 합니다. 칩 목록은 각 페이지의 `.filters` 안에 있습니다.
- 필터 칩의 숫자(`chip__count`)와 제목의 종수 표기도 함께 고쳐 주세요.

## 문의 양식 — 지금은 메일(mailto) 방식

- `메일로 보내기` → 작성 내용으로 `greenbioms@gmail.com` 행 메일 창을 엽니다.
- `내용 복사` → 같은 내용을 클립보드로 복사합니다.
- 서버가 없어도 동작하지만, 방문자의 메일 앱이 설정돼 있어야 실제 발송이 됩니다.

### Web3Forms 로 바꾸려면 (권장: 실제 접수·기록)

1. https://web3forms.com 에서 `greenbioms@gmail.com` 으로 access key 를 받습니다.
2. `inquiry-services-page/index.html` 의 `<form ... data-inquiry-form data-endpoint="">` 에
   주소를 넣습니다: `data-endpoint="https://api.web3forms.com/submit"`.
3. 같은 form 안에 hidden 필드를 추가합니다.
   ```html
   <input type="hidden" name="access_key" value="발급받은키">
   <input type="hidden" name="subject" value="[그린바이오소재과학] 홈페이지 문의">
   ```
- `assets/js/app.js` 는 `data-endpoint` 가 있으면 fetch 로 POST 하고, 실패하면 메일·복사 안내를 보여 줍니다.
- Formspree 등 다른 서비스도 같은 방식(엔드포인트 + hidden 필드)으로 붙일 수 있습니다.

## 배포 (Cloudflare Pages)

- GitHub 저장소: `greenbioms/greenbioms-web` (이 폴더가 저장소 루트)
- Cloudflare Pages: **Framework preset `None`**, **Build command 없음**, **Build output directory `/`**
- 배포 후 주소: `https://greenbioms-web.pages.dev` (프로젝트 이름에 따라 달라짐)
- `_redirects` 가 `/inquiry-services-page.html` → `/inquiry-services-page/` 등 예전 Wix 주소를 새 주소로 넘깁니다.

## 도메인 연결 (가비아 → Cloudflare)

1. Cloudflare 에서 `greenbioms.com` 을 Add a site 로 추가하고 표시되는 **네임서버 2개**를 확인합니다.
2. 가비아 → My가비아 → 도메인 관리 → 네임서버 변경에서 그 2개로 교체합니다.
3. Cloudflare Pages 프로젝트 → Custom domains 에 `www.greenbioms.com`, `greenbioms.com` 추가.
4. Wix 구독이 끝나기 전에 옮기면 두 곳이 동시에 응답할 수 있으니, Wix 사이트는 그대로 두고
   네임서버만 바꾸면 됩니다(Wix 도메인 연결은 자동으로 끊깁니다).

## SEO 메모

- `<head>` 에 기존 `google-site-verification`, `naver-site-verification` 메타태그를 그대로 넣었습니다.
  도메인을 옮겨도 같은 URL 에 태그가 있으면 Search Console·서치어드바이저 소유 확인이 유지됩니다.
- 페이지별 title·description·canonical, 홈에 Organization / LocalBusiness / WebSite / ItemList JSON-LD,
  하위 페이지에 BreadcrumbList·CollectionPage/ContactPage JSON-LD 가 들어 있습니다.
- `robots.txt` 는 검색엔진과 주요 AI 크롤러(GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot)를 허용합니다.
