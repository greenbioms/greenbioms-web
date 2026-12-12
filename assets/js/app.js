/* 그린바이오소재과학 static site — small, dependency-free enhancements */
(function () {
  "use strict";

  var EMAIL = "greenbioms@gmail.com";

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

  /* ---------- catalog filters ---------- */
  function initFilters() {
    var groups = document.querySelectorAll("[data-filter-group]");
    Array.prototype.forEach.call(groups, function (bar) {
      var target = document.querySelector(bar.getAttribute("data-filter-target"));
      if (!target) return;
      var cards = Array.prototype.slice.call(target.querySelectorAll("[data-cat]"));
      var chips = Array.prototype.slice.call(bar.querySelectorAll("[data-filter]"));

      function apply(value) {
        var visible = 0;
        cards.forEach(function (card) {
          var match =
            value === "all" ||
            card.getAttribute("data-group") === value ||
            card.getAttribute("data-cat") === value;
          card.hidden = !match;
          if (match) visible++;
        });
        chips.forEach(function (chip) {
          chip.setAttribute(
            "aria-pressed",
            chip.getAttribute("data-filter") === value ? "true" : "false"
          );
        });
        var note = document.querySelector(target.getAttribute("data-empty-note") || "");
        if (note) note.hidden = visible !== 0;
      }

      bar.addEventListener("click", function (e) {
        var chip = e.target.closest("[data-filter]");
        if (!chip) return;
        apply(chip.getAttribute("data-filter"));
      });
    });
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
      var lines = [
        "안녕하세요, 그린바이오소재과학에 견적·기술 문의드립니다.",
        "",
        "· 담당자: " + get("name"),
        "· 회사/기관: " + (get("company") || "-"),
        "· 연락처: " + get("phone"),
        "· 이메일: " + (get("email") || "-"),
        "· 관심 서비스: " + get("service"),
        "",
        "· 문의 내용",
        get("message"),
        "",
        "—",
        "그린바이오소재과학 홈페이지 문의 양식에서 보냈습니다."
      ];
      return lines.join("\n");
    }

    function mailtoLink() {
      var subject = "[그린바이오소재과학] 견적·기술 문의 - " + form.elements.name.value.trim();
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
        // Optional: Web3Forms / Formspree style endpoint (see README).
        var data = new FormData(form);
        fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json" },
          body: data
        })
          .then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            showStatus(
              "<strong>문의가 접수되었습니다.</strong> 남겨 주신 연락처로 담당자가 회신드립니다."
            );
            form.reset();
          })
          .catch(function () {
            showStatus(
              "<strong>전송이 되지 않았습니다.</strong> 잠시 후 다시 시도하시거나, <em>내용 복사</em>로 복사해 <a href=\"mailto:" +
                EMAIL +
                "\">" +
                EMAIL +
                "</a> 로 보내 주세요."
            );
          });
        return;
      }

      var link = mailtoLink();
      window.location.href = link;
      showStatus(
        "<strong>메일 작성 창을 열었습니다.</strong> 보내기 전에 내용을 한 번 확인해 주세요. " +
          "메일 앱이 열리지 않으면 <a href=\"" +
          link +
          "\">여기를 눌러 메일 쓰기</a>를 열거나, 아래 <em>내용 복사</em>로 복사해 <a href=\"mailto:" +
          EMAIL +
          "\">" +
          EMAIL +
          "</a> 로 보내 주세요."
      );
    });

    if (copyBtn) {
      copyBtn.addEventListener("click", function () {
        if (!form.reportValidity()) return;
        var text = "To: " + EMAIL + "\n\n" + buildMailBody();
        var done = function () {
          showStatus("<strong>문의 내용을 복사했습니다.</strong> " + EMAIL + " 로 붙여넣어 보내 주세요.");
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
            showStatus("복사가 되지 않았습니다. 문의 내용을 직접 선택해 복사해 주세요.");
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

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", function () {
      initNav();
      initFilters();
      initForm();
      initYear();
    });
  } else {
    initNav();
    initFilters();
    initForm();
    initYear();
  }
})();
