/* DRAFT (2026-12-15) — 멀티벤더 고객 맞춤 소싱형 시안
   견적 담기(Sourcing List) + 문의 폼 자동 입력. 국문·영문 공용. */
(function () {
  "use strict";

  var LANG =
    (document.documentElement.getAttribute("lang") || "ko").toLowerCase().indexOf("en") === 0
      ? "en"
      : "ko";
  var STORE_KEY = "gbms_sourcing_list_v1";
  var CATALOG = (window.GBMS_CATALOG && window.GBMS_CATALOG[LANG]) || {};

  var T =
    LANG === "en"
      ? {
          add: "Add to quote list",
          added: "Added ✓",
          remove: "Remove from list",
          linePrefix: "spec/quantity: ",
          base: "/en/inquiry-services-page/"
        }
      : {
          add: "견적 담기",
          added: "담김 ✓",
          remove: "목록에서 빼기",
          linePrefix: "규격/수량: ",
          base: "/inquiry-services-page/"
        };

  function read() {
    try {
      var raw = window.localStorage.getItem(STORE_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Object.prototype.toString.call(arr) === "[object Array]" ? arr : [];
    } catch (e) {
      return [];
    }
  }

  function write(arr) {
    try {
      window.localStorage.setItem(STORE_KEY, JSON.stringify(arr));
    } catch (e) {}
  }

  function clean(arr) {
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var id = arr[i];
      if (typeof id !== "string" || !CATALOG[id] || out.indexOf(id) !== -1) continue;
      out.push(id);
    }
    return out;
  }

  function info(id) {
    return CATALOG[id] || { name: id, cat: "" };
  }

  var list = clean(read());

  /* ---------------- catalog pages ---------------- */

  function syncButtons() {
    var btns = document.querySelectorAll("[data-add-item]");
    Array.prototype.forEach.call(btns, function (btn) {
      var on = list.indexOf(btn.getAttribute("data-add-item")) !== -1;
      btn.setAttribute("aria-pressed", on ? "true" : "false");
      btn.textContent = on ? T.added : T.add;
      if (on) btn.classList.add("is-added");
      else btn.classList.remove("is-added");
    });
  }

  function renderBar() {
    var bar = document.querySelector("[data-pickbar]");
    if (!bar) return;
    var countEl = bar.querySelector("[data-pickbar-count]");
    var chips = bar.querySelector("[data-pickbar-chips]");
    var go = bar.querySelector("[data-pickbar-go]");

    if (countEl) countEl.textContent = String(list.length);
    if (chips) {
      chips.innerHTML = "";
      list.forEach(function (id) {
        var li = document.createElement("li");
        li.className = "pickbar__chip";
        li.textContent = info(id).name;
        chips.appendChild(li);
      });
    }
    if (go) {
      go.setAttribute("href", T.base + "?items=" + encodeURIComponent(list.join(",")));
    }
    bar.hidden = list.length === 0;
    if (list.length) document.body.classList.add("has-pickbar");
    else document.body.classList.remove("has-pickbar");
  }

  function toggle(id) {
    var i = list.indexOf(id);
    if (i === -1) list.push(id);
    else list.splice(i, 1);
    list = clean(list);
    write(list);
    syncButtons();
    renderBar();
  }

  function initCatalogPage() {
    document.addEventListener("click", function (e) {
      var target = e.target;
      if (!target || !target.closest) return;
      var addBtn = target.closest("[data-add-item]");
      if (addBtn) {
        e.preventDefault();
        toggle(addBtn.getAttribute("data-add-item"));
        return;
      }
      if (target.closest("[data-pickbar-clear]")) {
        e.preventDefault();
        list = [];
        write(list);
        syncButtons();
        renderBar();
      }
    });
    syncButtons();
    renderBar();
  }

  /* ---------------- inquiry page ---------------- */

  function initInquiryPage() {
    var box = document.querySelector("[data-sourcing-pick]");
    var ta = document.querySelector("[data-sourcing-textarea]");
    if (!box || !ta) return;

    var params = new URLSearchParams(window.location.search);
    var raw = params.get("items");
    if (raw) {
      list = clean(
        raw.split(",").map(function (s) {
          return s.trim();
        })
      );
      write(list);
      // 주소창의 ?items= 는 1회만 읽고 지운다(새로고침해도 지운 품목이 되살아나지 않게)
      try {
        window.history.replaceState(null, "", window.location.pathname + window.location.hash);
      } catch (e) {}
    }

    var chips = box.querySelector("[data-sourcing-chips]");
    var countEl = box.querySelector("[data-sourcing-count]");

    function lineFor(id) {
      var it = info(id);
      return "· " + it.name + (it.cat ? " — " + it.cat : "") + " · " + T.linePrefix;
    }

    function generate() {
      return list
        .map(function (id) {
          return lineFor(id);
        })
        .join("\n");
    }

    function refreshTextarea(removedId) {
      var edited = ta.value !== "" && ta.value !== ta.getAttribute("data-generated");
      if (!edited) {
        ta.value = generate();
      } else if (removedId) {
        var prefix = "· " + info(removedId).name;
        ta.value = ta.value
          .split("\n")
          .filter(function (line) {
            return line.indexOf(prefix) !== 0;
          })
          .join("\n");
      }
      ta.setAttribute("data-generated", generate());
    }

    function render() {
      if (countEl) countEl.textContent = String(list.length);
      if (chips) {
        chips.innerHTML = "";
        list.forEach(function (id) {
          var li = document.createElement("li");
          li.className = "sourcing-chip";
          var name = document.createElement("span");
          name.textContent = info(id).name;
          var btn = document.createElement("button");
          btn.type = "button";
          btn.setAttribute("data-remove-item", id);
          btn.setAttribute("aria-label", T.remove + ": " + info(id).name);
          btn.textContent = "×";
          li.appendChild(name);
          li.appendChild(btn);
          chips.appendChild(li);
        });
      }
      box.hidden = list.length === 0;
    }

    if (chips) {
      chips.addEventListener("click", function (e) {
        var btn = e.target.closest ? e.target.closest("[data-remove-item]") : null;
        if (!btn) return;
        var id = btn.getAttribute("data-remove-item");
        list = list.filter(function (x) {
          return x !== id;
        });
        write(list);
        render();
        refreshTextarea(id);
      });
    }

    render();
    ta.value = generate();
    ta.setAttribute("data-generated", ta.value);
  }

  function boot() {
    if (document.querySelector("[data-pickbar]")) initCatalogPage();
    if (document.querySelector("[data-sourcing-pick]")) initInquiryPage();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
