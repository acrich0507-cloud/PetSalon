(function () {
  var headerToggle = document.querySelector(".nav-toggle");
  var nav = document.querySelector(".nav");

  function closeNav() {
    if (!nav || !headerToggle) return;
    nav.classList.remove("is-open");
    headerToggle.setAttribute("aria-expanded", "false");
  }

  if (headerToggle && nav) {
    headerToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      headerToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeNav);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeNav();
    });
  }

  var demo = document.querySelector("[data-demo]");
  if (!demo) return;

  var dates = [
    { label: "12/15（二）", weekday: 2 },
    { label: "12/16（三）", weekday: 3 },
    { label: "12/17（四）", weekday: 4 },
    { label: "12/18（五）", weekday: 5 },
    { label: "12/19（六）", weekday: 6 },
    { label: "12/20（日）", weekday: 0 },
    { label: "12/21（一）", weekday: 1 }
  ];
  var storeClosed = [1];

  var state = {
    step: 1,
    pet: "",
    groomer: "",
    date: "",
    service: "",
    time: "",
    sent: false
  };

  var panels = demo.querySelectorAll("[data-panel]");
  var stepButtons = demo.querySelectorAll(".step-btn");
  var prevButton = demo.querySelector("[data-prev]");
  var nextButton = demo.querySelector("[data-next]");
  var demoNav = demo.querySelector(".demo-nav");
  var announcer = document.querySelector("#step-announcer");
  var hint = document.querySelector("#flow-hint");
  var petSelect = document.querySelector("#pet-select");
  var groomerSelect = document.querySelector("#groomer-select");
  var datePrompt = document.querySelector("#date-prompt");
  var dateBoard = document.querySelector("#date-board");
  var dateChoices = document.querySelector("#date-choices");
  var slotNote = document.querySelector("#slot-note");
  var sendState = document.querySelector("#send-state");
  var stepNames = ["", "寵物選擇", "服務選擇", "選擇時段", "傳訊息給官方 LINE 帳號"];
  var hintText = {
    1: "請選擇毛小孩、美容師，並點一個可預約日期。",
    2: "請選擇服務。",
    3: "請選擇時段。"
  };

  function selectedOption(select) {
    return select.options[select.selectedIndex];
  }

  function petText() {
    var option = selectedOption(petSelect);
    if (!option || !option.value) return "";
    return option.getAttribute("data-name") + "（" + option.getAttribute("data-breed") + "）";
  }

  function groomerText() {
    var option = selectedOption(groomerSelect);
    if (!option || !option.value) return "";
    return option.getAttribute("data-name");
  }

  function groomerOffDays() {
    var option = selectedOption(groomerSelect);
    if (!option || !option.value) return [];
    return option.getAttribute("data-off").split(",").map(function (item) {
      return Number(item);
    });
  }

  function isReady(step) {
    if (step === 1) return Boolean(state.pet && state.groomer && state.date);
    if (step === 2) return Boolean(state.service);
    if (step === 3) return Boolean(state.time);
    return true;
  }

  function showHint(step) {
    hint.hidden = false;
    hint.textContent = hintText[step] || "";
  }

  function clearHint() {
    hint.hidden = true;
    hint.textContent = "";
  }

  function lineText() {
    return "AC寵物預約\n毛小孩：" + petText() + "\n美容師：" + groomerText() + "\n服務：" + state.service + "\n時段：" + state.date + " " + state.time;
  }

  function renderDates() {
    if (!state.pet || !state.groomer) {
      dateBoard.hidden = true;
      datePrompt.hidden = false;
      state.date = "";
      dateChoices.innerHTML = "";
      return;
    }

    var offDays = groomerOffDays();
    var stillValid = false;
    datePrompt.hidden = true;
    dateBoard.hidden = false;
    dateChoices.innerHTML = dates.map(function (day) {
      var reason = "";
      if (storeClosed.indexOf(day.weekday) !== -1) reason = "店休";
      else if (offDays.indexOf(day.weekday) !== -1) reason = "美容師休假";
      var selected = !reason && state.date === day.label;
      if (selected) stillValid = true;
      return '<button type="button" class="choice' +
        (selected ? " is-selected" : "") +
        (reason ? " is-blocked" : "") +
        '" data-value="' + day.label + '"' +
        (reason ? " disabled" : "") +
        ' aria-pressed="' + (selected ? "true" : "false") + '">' +
        "<span>" + day.label + "</span>" +
        '<span class="choice-meta">' + (reason || "可預約") + "</span></button>";
    }).join("");
    if (!stillValid) state.date = "";
  }

  function renderFinish() {
    document.querySelector("#sum-pet").textContent = petText();
    document.querySelector("#sum-groomer").textContent = groomerText();
    document.querySelector("#sum-service").textContent = state.service;
    document.querySelector("#sum-when").textContent = state.date + " " + state.time;
    document.querySelector("#line-message").textContent = lineText();
    sendState.hidden = !state.sent;
  }

  function showStep(step) {
    if (step !== 4) state.sent = false;
    state.step = step;
    panels.forEach(function (panel) {
      panel.hidden = Number(panel.getAttribute("data-panel")) !== step;
    });
    stepButtons.forEach(function (button) {
      var number = Number(button.getAttribute("data-step"));
      button.classList.toggle("is-current", number === step);
      button.classList.toggle("is-done", number < step);
      if (number === step) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    demoNav.hidden = step === 4;
    prevButton.hidden = step === 1;
    if (step === 3) {
      slotNote.textContent = state.date + " 的可選時段。已滿的時段不能選，以下為示意。";
    }
    if (step === 4) renderFinish();
    else nextButton.textContent = "下一步";
    announcer.textContent = "第 " + step + " 步，" + stepNames[step];
  }

  function selectChoice(group, value) {
    demo.querySelectorAll('.choice[data-group="' + group + '"]').forEach(function (item) {
      var on = item.getAttribute("data-value") === value && value !== "";
      item.classList.toggle("is-selected", on);
      if (!item.disabled) item.setAttribute("aria-pressed", on ? "true" : "false");
    });
  }

  function resetDemo() {
    state.pet = "";
    state.groomer = "";
    state.date = "";
    state.service = "";
    state.time = "";
    state.sent = false;
    petSelect.value = "";
    groomerSelect.value = "";
    selectChoice("service", "");
    selectChoice("time", "");
    renderDates();
    clearHint();
    showStep(1);
  }

  stepButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var target = Number(button.getAttribute("data-step"));
      if (target > state.step) {
        var step = 1;
        for (; step < target; step += 1) {
          if (!isReady(step)) {
            showStep(step);
            showHint(step);
            return;
          }
        }
      }
      clearHint();
      showStep(target);
    });
  });

  prevButton.addEventListener("click", function () {
    if (state.step > 1) {
      clearHint();
      showStep(state.step - 1);
    }
  });

  nextButton.addEventListener("click", function () {
    if (state.step < 4) {
      if (!isReady(state.step)) {
        showHint(state.step);
        return;
      }
      clearHint();
      showStep(state.step + 1);
    }
  });

  petSelect.addEventListener("change", function () {
    state.pet = petSelect.value;
    state.sent = false;
    clearHint();
    renderDates();
  });

  groomerSelect.addEventListener("change", function () {
    state.groomer = groomerSelect.value;
    state.sent = false;
    clearHint();
    renderDates();
  });

  dateChoices.addEventListener("click", function (event) {
    var button = event.target.closest("button");
    if (!button || button.disabled || !dateChoices.contains(button)) return;
    state.date = button.getAttribute("data-value");
    state.sent = false;
    clearHint();
    renderDates();
  });

  demo.querySelectorAll('.choice[data-group="service"], .choice[data-group="time"]').forEach(function (button) {
    button.addEventListener("click", function () {
      if (button.disabled) return;
      var group = button.getAttribute("data-group");
      state[group] = button.getAttribute("data-value");
      state.sent = false;
      selectChoice(group, state[group]);
      clearHint();
    });
  });

  renderDates();
})();

(function () {
  var sign = document.querySelector("[data-sign]");
  if (!sign) return;

  var state = { step: 1, signed: false };
  var panels = sign.querySelectorAll("[data-sign-panel]");
  var stepButtons = sign.querySelectorAll("[data-sign-step]");
  var prevButton = sign.querySelector("[data-sign-prev]");
  var nextButton = sign.querySelector("[data-sign-next]");
  var signNav = sign.querySelector("[data-sign-nav]");
  var announcer = document.querySelector("#sign-announcer");
  var hint = document.querySelector("#sign-hint");
  var nameInput = document.querySelector("#owner-name");
  var phoneInput = document.querySelector("#owner-phone");
  var canvas = document.querySelector("#sign-pad");
  var padWrap = document.querySelector("#sign-pad-wrap");
  var signState = document.querySelector("#sign-state");
  var clearButton = document.querySelector("#clear-sign");
  var ctx = canvas.getContext("2d");
  var drawing = false;
  var lastPoint = null;
  var fittedWidth = 0;
  var stepNames = ["", "資料確認", "契約確認", "輸入基本資料", "飼主簽章", "產出數位契約"];
  var hintText = {
    3: "請輸入飼主姓名與手機。",
    4: "請在畫布上簽名。"
  };

  function ownerName() {
    return nameInput.value.trim();
  }

  function ownerPhone() {
    return phoneInput.value.trim();
  }

  function isReady(step) {
    if (step === 3) return Boolean(ownerName() && ownerPhone());
    if (step === 4) return state.signed;
    return true;
  }

  function showHint(step) {
    hint.hidden = false;
    hint.textContent = hintText[step] || "";
  }

  function clearHint() {
    hint.hidden = true;
    hint.textContent = "";
  }

  function pos(event) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top
    };
  }

  function fitCanvas(force) {
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    var width = canvas.clientWidth;
    var height = canvas.clientHeight;
    if (!width || !height) return;
    if (!force && fittedWidth === width) return;
    canvas.width = Math.floor(width * ratio);
    canvas.height = Math.floor(height * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    fittedWidth = width;
    state.signed = false;
    padWrap.classList.remove("is-signed");
    signState.textContent = "尚未簽名";
  }

  function showStep(step) {
    state.step = step;
    panels.forEach(function (panel) {
      panel.hidden = Number(panel.getAttribute("data-sign-panel")) !== step;
    });
    stepButtons.forEach(function (button) {
      var number = Number(button.getAttribute("data-sign-step"));
      button.classList.toggle("is-current", number === step);
      button.classList.toggle("is-done", number < step);
      if (number === step) button.setAttribute("aria-current", "step");
      else button.removeAttribute("aria-current");
    });
    signNav.hidden = step === 5;
    prevButton.hidden = step === 1;
    if (step === 4) window.requestAnimationFrame(function () { fitCanvas(false); });
    announcer.textContent = "第 " + step + " 步，" + stepNames[step];
  }

  stepButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      var target = Number(button.getAttribute("data-sign-step"));
      if (target > state.step) {
        var step = 1;
        for (; step < target; step += 1) {
          if (!isReady(step)) {
            showStep(step);
            showHint(step);
            return;
          }
        }
      }
      clearHint();
      showStep(target);
    });
  });

  prevButton.addEventListener("click", function () {
    if (state.step > 1) {
      clearHint();
      showStep(state.step - 1);
    }
  });

  nextButton.addEventListener("click", function () {
    if (state.step >= 5) return;
    if (!isReady(state.step)) {
      showHint(state.step);
      return;
    }
    clearHint();
    showStep(state.step + 1);
  });

  nameInput.addEventListener("input", clearHint);
  phoneInput.addEventListener("input", clearHint);

  canvas.addEventListener("pointerdown", function (event) {
    canvas.setPointerCapture(event.pointerId);
    drawing = true;
    lastPoint = pos(event);
    state.signed = true;
    padWrap.classList.add("is-signed");
    signState.textContent = "已在此畫面簽名";
    clearHint();
  });

  canvas.addEventListener("pointermove", function (event) {
    if (!drawing) return;
    var point = pos(event);
    ctx.strokeStyle = "#142033";
    ctx.lineWidth = 2.2;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(lastPoint.x, lastPoint.y);
    ctx.lineTo(point.x, point.y);
    ctx.stroke();
    lastPoint = point;
  });

  function stopDraw() {
    drawing = false;
  }

  canvas.addEventListener("pointerup", stopDraw);
  canvas.addEventListener("pointercancel", stopDraw);

  clearButton.addEventListener("click", function () {
    fitCanvas(true);
  });

  window.addEventListener("resize", function () {
    if (state.step === 4) fitCanvas(true);
  });
})();
