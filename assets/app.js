// 站点交互：移动端导航、产品筛选、滚动入场、留言整理
// 无依赖，原生 JS。
(function () {
  "use strict";

  var reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------------------------- 移动端导航 ---------------------------- */
  var toggle = document.getElementById("nav-toggle");
  var nav = document.getElementById("site-nav");

  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      document.body.classList.toggle("nav-open", open);
    });

    nav.addEventListener("click", function (e) {
      if (e.target.closest("a") && window.innerWidth <= 920) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        document.body.classList.remove("nav-open");
      }
    });
  }

  /* ------------------------------ 滚动入场 ---------------------------- */
  var revealNodes = document.querySelectorAll(".reveal");

  function revealAll() {
    for (var i = 0; i < revealNodes.length; i++) revealNodes[i].classList.add("is-in");
  }

  if (!revealNodes.length) {
    // 不用处理
  } else if (reduced || !("IntersectionObserver" in window)) {
    revealAll();
  } else {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 }
    );
    for (var j = 0; j < revealNodes.length; j++) io.observe(revealNodes[j]);
    setTimeout(revealAll, 1600);
  }

  /* ------------------------------ 产品筛选 ---------------------------- */
  var filterBar = document.querySelector(".filter-bar");
  var grid = document.getElementById("product-grid");

  if (filterBar && grid) {
    filterBar.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-filter]");
      if (!btn) return;

      var value = btn.getAttribute("data-filter");
      var chips = filterBar.querySelectorAll(".chip");
      for (var i = 0; i < chips.length; i++) {
        var on = chips[i] === btn;
        chips[i].classList.toggle("is-active", on);
        chips[i].setAttribute("aria-pressed", on ? "true" : "false");
      }

      var cards = grid.querySelectorAll(".product");
      for (var k = 0; k < cards.length; k++) {
        var match = value === "all" || cards[k].getAttribute("data-cat") === value;
        cards[k].hidden = !match;
      }
    });
  }

  /* ------------------------------ 留言整理 ---------------------------- */
  var form = document.getElementById("lead-form");
  var result = document.getElementById("lead-result");
  var output = document.getElementById("lead-output");
  var copyBtn = document.getElementById("copy-btn");
  var mailBtn = document.getElementById("mail-btn");

  if (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var data = {
        name: form.elements.name.value.trim(),
        phone: form.elements.phone.value.trim(),
        scene: form.elements.scene.value,
        msg: form.elements.msg.value.trim(),
      };

      var missing = [];
      if (!data.name) missing.push("称呼");
      if (!data.phone) missing.push("电话或微信");
      if (!data.msg) missing.push("需求描述");

      if (missing.length) {
        window.alert("还差一点：请填写" + missing.join("、") + "。");
        return;
      }

      var text =
        "【网站留言】\n" +
        "称呼：" + data.name + "\n" +
        "电话/微信：" + data.phone + "\n" +
        "使用场景：" + data.scene + "\n" +
        "需求描述：" + data.msg + "\n" +
        "时间：" + new Date().toLocaleString("zh-CN");

      output.textContent = text;
      result.hidden = false;

      if (mailBtn) {
        mailBtn.href =
          "mailto:hello@lanfeng.example" +
          "?subject=" + encodeURIComponent("网站留言：" + data.name) +
          "&body=" + encodeURIComponent(text);
      }

      result.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "center" });
    });
  }

  if (copyBtn && output) {
    copyBtn.addEventListener("click", function () {
      var text = output.textContent;
      var done = function () {
        var old = copyBtn.textContent;
        copyBtn.textContent = "已复制";
        setTimeout(function () {
          copyBtn.textContent = old;
        }, 1800);
      };

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, function () {
          window.prompt("手动复制下面内容：", text);
        });
      } else {
        var ta = document.createElement("textarea");
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        try {
          document.execCommand("copy");
          done();
        } catch (err) {
          window.prompt("手动复制下面内容：", text);
        }
        document.body.removeChild(ta);
      }
    });
  }
})();
