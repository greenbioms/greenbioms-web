/**
 * functions/_middleware.js — Cloudflare Pages Function
 *
 * 첫 접속(GET /)에서만 동작한다.
 *  1) 방문자가 직접 고른 언어(gbms_lang 쿠키)가 있으면 그것을 따른다.
 *     - gbms_lang=ko → 항상 한글 페이지(/)
 *     - gbms_lang=en → /en/ 으로 302
 *  2) 쿠키가 없으면 접속 국가(CF-IPCountry)를 본다.
 *     - 한국(KR) · 알 수 없음(T1/XX) → 한글 유지
 *     - 그 밖의 국가 → /en/ 으로 302
 *  3) 검색·SNS 봇은 리다이렉트하지 않는다(양쪽 페이지의 색인·미리보기 유지).
 * 하위 경로·정적 에셋 요청은 건드리지 않는다.
 */

const COOKIE_NAME = "gbms_lang";
const EN_PATH = "/en/";
const PASSTHROUGH_COUNTRIES = { KR: true, T1: true, XX: true };

/* 검색·SNS·AI 크롤러 User-Agent 조각 */
const BOT_PATTERN =
  "bot|crawler|spider|slurp|google|bing|yeti|naver|daum|facebookexternalhit|" +
  "kakaotalk|twitterbot|linkedinbot|whatsapp|telegram|discord|slackbot|applebot|" +
  "yandex|baidu|ahrefs|semrush|gptbot|oai-searchbot|chatgpt-user|claudebot|" +
  "perplexity|amazonbot|embedly|pinterest|w3c_validator|lighthouse|pagespeed";
const BOT_RE = new RegExp(BOT_PATTERN, "i");

function readCookie(request, name) {
  const header = request.headers.get("Cookie") || "";
  const parts = header.split(";");
  for (let i = 0; i < parts.length; i++) {
    const part = parts[i];
    const eq = part.indexOf("=");
    if (eq === -1) continue;
    if (part.slice(0, eq).trim() !== name) continue;
    let value = part.slice(eq + 1).trim();
    if (value.length > 1 && value[0] === '"' && value[value.length - 1] === '"') {
      value = value.slice(1, -1);
    }
    try {
      return decodeURIComponent(value);
    } catch (err) {
      return value;
    }
  }
  return null;
}

function visitorCountry(request) {
  let country = "";
  if (request.cf && typeof request.cf.country === "string") {
    country = request.cf.country;
  }
  if (!country) {
    country = request.headers.get("CF-IPCountry") || "";
  }
  return country.trim().toUpperCase();
}

export async function onRequest(context) {
  const request = context.request;
  const url = new URL(request.url);

  // 루트 GET 만 대상. 하위 경로·정적 에셋·그 밖의 메서드는 그대로 통과.
  if (request.method !== "GET" || url.pathname !== "/") {
    return context.next();
  }

  // 검색·SNS 봇과 Cloudflare가 확인한 공식 봇은 리다이렉트하지 않는다.
  const ua = request.headers.get("User-Agent") || "";
  if (BOT_RE.test(ua)) return context.next();
  const botManagement = request.cf && request.cf.botManagement;
  if (botManagement && botManagement.verifiedBot) return context.next();

  // 방문자가 직접 고른 언어가 우선.
  const pref = (readCookie(request, COOKIE_NAME) || "").trim().toLowerCase();
  if (pref === "ko") return context.next();

  const country = visitorCountry(request);
  const toEnglish =
    pref === "en" || Boolean(country) && !PASSTHROUGH_COUNTRIES[country];

  if (!toEnglish) return context.next();

  return new Response(null, {
    status: 302,
    headers: {
      Location: EN_PATH + url.search,
      "Cache-Control": "no-store",
      Vary: "CF-IPCountry, Cookie, User-Agent",
    },
  });
}
