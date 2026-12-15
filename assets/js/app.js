/* GreenBio Materials Science — static site enhancements (KO/EN) */
(function () {
  "use strict";

  var EMAIL = "greenbioms@gmail.com";
  var EN = (document.documentElement.getAttribute("lang") || "").toLowerCase().indexOf("en") === 0;

  var T = EN
    ? {
        mailIntro: "Hello, I would like to send a quote or technical inquiry to GreenBio Materials Science (GREENBIOMS).",
        fName: "Name",
        fCompany: "Company / institution",
        fPhone: "Phone",
        fEmail: "Email",
        fService: "Service of interest",
        fPurpose: "Purpose / stage",
        fQty: "Estimated quantity",
        fTimeline: "Required timeline",
        fDocs: "Documents needed",
        fItems: "Items of interest / request list",
        fMessage: "Inquiry",
        dash: "-",
        subject: "[GREENBIOMS] Quote & technical inquiry - ",
        mailFooter: "Sent from the GreenBio Materials Science website inquiry form.",
        sent: "<strong>Your inquiry has been submitted.</strong> Our team will reply to the contact details you left.",
        sendFail: "<strong>Your message could not be sent.</strong> Please try again in a moment, or use <em>Copy message</em> and send it to <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a>.",
        mailOpened: "<strong>Your email app has opened.</strong> Please check the message before sending. If nothing opens, use <a href=\"mailto:",
        mailOpened2: "\">this link to write the email</a>, or use <em>Copy message</em> below and send it to <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a>.",
        copied: "<strong>Message copied.</strong> Please paste it into an email to " + EMAIL + ".",
        copyFail: "Copying failed. Please select the text and copy it manually."
      }
    : {
        mailIntro: "안녕하세요, 그린바이오소재과학에 견적·기술 문의드립니다.",
        fName: "담당자",
        fCompany: "회사/기관",
        fPhone: "연락처",
        fEmail: "이메일",
        fService: "관심 서비스",
        fPurpose: "용도/단계",
        fQty: "희망 수량",
        fTimeline: "희망 납기",
        fDocs: "필요 서류",
        fItems: "관심 품목 / 요청 목록",
        fMessage: "문의 내용",
        dash: "-",
        subject: "[그린바이오소재과학] 견적·기술 문의 - ",
        mailFooter: "그린바이오소재과학 홈페이지 문의 양식에서 보냈습니다.",
        sent: "<strong>문의가 접수되었습니다.</strong> 남겨 주신 연락처로 담당자가 회신드립니다.",
        sendFail: "<strong>전송이 되지 않았습니다.</strong> 잠시 후 다시 시도하시거나, <em>내용 복사</em>로 복사해 <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a> 로 보내 주세요.",
        mailOpened: "<strong>메일 작성 창을 열었습니다.</strong> 보내기 전에 내용을 한 번 확인해 주세요. 메일 앱이 열리지 않으면 <a href=\"",
        mailOpened2: "\">여기를 눌러 메일 쓰기</a>를 열거나, 아래 <em>내용 복사</em>로 복사해 <a href=\"mailto:" + EMAIL + "\">" + EMAIL + "</a> 로 보내 주세요.",
        copied: "<strong>문의 내용을 복사했습니다.</strong> " + EMAIL + " 로 붙여넣어 보내 주세요.",
        copyFail: "복사가 되지 않았습니다. 문의 내용을 직접 선택해 복사해 주세요."
      };

  /* ---------- mobile navigation ---------- */
  function initNav() {
    var toggle = document.querySelector("[data-nav-toggle]");
    var nav = document.querySelector("[data-nav]");
    if (!toggle || !nav) return;

    toggle.addEventListener("click", function () {
      var open = nav.getAttribute("data-open") === "true";
      nav.setAttribute("data-open", open ? "false" : "true");
      toggle.setAttribute("aria-expanded", open ? "false" : "true");
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.getAttribute("data-open") === "true") {
        nav.setAttribute("data-open", "false");
        toggle.setAttribute("aria-expanded", "false");
        toggle.focus();
      }
    });
  }

  /* ---------- language preference (gbms_lang cookie) ---------- */
  /* 해외 IP 자동 영문 연결(functions/_middleware.js)이 이 쿠키를 존중한다.
     직접 고른 언어를 30일 동안 기억한다. */
  function initLangSwitch() {
    var items = document.querySelectorAll(".lang-switch a[hreflang]");
    if (!items.length) return;

    Array.prototype.forEach.call(items, function (item) {
      item.addEventListener("click", function (e) {
        var lang = (item.getAttribute("hreflang") || "").toLowerCase();
        if (lang !== "ko" && lang !== "en") return;
        document.cookie =
          "gbms_lang=" + lang + "; path=/; max-age=2592000; SameSite=Lax";
        // 이미 그 언어 페이지에 있으면 다시 불러오지 않는다.
        if (item.getAttribute("aria-current") === "page") e.preventDefault();
      });
    });
  }

  /* ---------- catalog filters + keyword search ---------- */
  function initFilters() {
    var bar = document.querySelector("[data-filter-group]");
    if (!bar) return;
    var target = document.querySelector(bar.getAttribute("data-filter-target"));
    if (!target) return;
    var cards = Array.prototype.slice.call(target.querySelectorAll("[data-cat]"));
    var chips = Array.prototype.slice.call(bar.querySelectorAll("[data-filter]"));
    var search = document.querySelector("[data-catalog-search]");
    var clearBtn = document.querySelector("[data-search-clear]");
    var countEl = document.querySelector("[data-filter-count]");
    var note = document.querySelector("#catalog-empty");
    var active = "all";

    function apply() {
      var q = search ? search.value.trim().toLowerCase() : "";
      var visible = 0;
      cards.forEach(function (card) {
        var byCat =
          active === "all" ||
          card.getAttribute("data-group") === active ||
          card.getAttribute("data-cat") === active;
        var byText = !q || (card.textContent || "").toLowerCase().indexOf(q) !== -1;
        var match = byCat && byText;
        card.hidden = !match;
        if (match) visible++;
      });
      chips.forEach(function (chip) {
        chip.setAttribute(
          "aria-pressed",
          chip.getAttribute("data-filter") === active ? "true" : "false"
        );
      });
      if (countEl) {
        var tpl = countEl.getAttribute(EN ? "data-tpl-en" : "data-tpl-ko") || "{n}";
        countEl.textContent = tpl.replace("{n}", visible).replace("{t}", cards.length);
      }
      if (note) note.hidden = visible !== 0;
    }

    bar.addEventListener("click", function (e) {
      var chip = e.target.closest("[data-filter]");
      if (!chip) return;
      active = chip.getAttribute("data-filter");
      apply();
    });

    if (search) {
      search.addEventListener("input", apply);
      search.addEventListener("search", apply);
    }
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (search) {
          search.value = "";
          search.focus();
        }
        apply();
      });
    }

    apply();
  }

  /* ---------- inquiry form ---------- */
  function initForm() {
    var form = document.querySelector("[data-inquiry-form]");
    if (!form) return;
    var status = document.querySelector("[data-form-status]");
    var copyBtn = form.querySelector("[data-copy]");

    function buildMailBody() {
      var get = function (name) {
        var el = form.elements[name];
        return el && el.value ? el.value.trim() : "";
      };
      var getChecked = function (name) {
        var els = form.querySelectorAll('[name="' + name + '"]');
        var out = [];
        Array.prototype.forEach.call(els, function (el) {
          if (el.checked) out.push(el.value);
        });
        return out.join(", ");
      };
      var items = get("items");
      var lines = [
        T.mailIntro,
        "",
        "· " + T.fName + ": " + get("name"),
        "· " + T.fCompany + ": " + (get("company") || T.dash),
        "· " + T.fPhone + ": " + get("phone"),
        "· " + T.fEmail + ": " + (get("email") || T.dash),
        "· " + T.fService + ": " + get("service"),
        "· " + T.fPurpose + ": " + (getChecked("purpose") || T.dash),
        "· " + T.fQty + ": " + (get("quantity") || T.dash),
        "· " + T.fTimeline + ": " + (get("timeline") || T.dash),
        "· " + T.fDocs + ": " + (getChecked("docs") || T.dash)
      ];
      if (items) {
        lines.push("", "· " + T.fItems, items);
      }
      lines.push("", "· " + T.fMessage, get("message"), "", "—", T.mailFooter);
      return lines.join("\n");
    }

    function mailtoLink() {
      var subject = T.subject + form.elements.name.value.trim();
      return (
        "mailto:" +
        EMAIL +
        "?subject=" +
        encodeURIComponent(subject) +
        "&body=" +
        encodeURIComponent(buildMailBody())
      );
    }

    function showStatus(html) {
      if (!status) return;
      status.innerHTML = html;
      status.hidden = false;
    }

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.reportValidity()) return;

      var endpoint = form.getAttribute("data-endpoint") || "";
      if (endpoint) {
        // Web3Forms / Formspree style endpoint (see README).
        var data = new FormData(form);
        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            showStatus(T.sent);
            form.reset();
          })
          .catch(function () {
            showStatus(T.sendFail);
          });
        return;
      }

      var link = mailtoLink();
      window.location.href = link;
      showStatus(T.mailOpened + link + T.mailOpened2);
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!form.reportValidity()) return;
        var text = "To: " + EMAIL + "\n\n" + buildMailBody();
        var done = function () {
          showStatus(T.copied);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else {
          fallback();
        }
        function fallback() {
          var ta = document.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.appendChild(ta);
          ta.select();
          try {
            document.execCommand("copy");
            done();
          } catch (err) {
            showStatus(T.copyFail);
          }
          document.body.removeChild(ta);
        }
      });
    }
  }

  /* ---------- misc ---------- */
  function initYear() {
    var els = document.querySelectorAll("[data-year]");
    var y = new Date().getFullYear();
    Array.prototype.forEach.call(els, function (el) {
      el.textContent = y;
    });
  }

  function boot() {
    initNav();
    initLangSwitch();
    initFilters();
    initForm();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
