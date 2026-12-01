/**
 * Trippy Tour & Travels — Interactive Landing Page Logic
 * Features:
 *  - Hero image slider & dynamic 4-tab quick search dock
 *  - Custom accessible Select Dropdown Pickers & Custom Calendar Date Pickers
 *  - Package, Service, and Fleet card prefill into booking forms
 *  - Live WhatsApp message preview & direct WhatsApp redirect (+917351281925)
 */
(function () {
  "use strict";

  const BUSINESS_NAME = "Trippy Tour & Travels";
  const WHATSAPP_NUMBER = "917351281925";
  const TWELVE_HOUR_TIME_PATTERN = /^(0?[1-9]|1[0-2]):[0-5]\d$/;
  const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];
  const WEEKDAYS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  let lastWhatsappMessage = "";

  function toYMD(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function formatDisplayDate(ymd) {
    if (!ymd) return "";
    const parts = ymd.split("-").map(Number);
    if (parts.length !== 3) return ymd;
    const d = new Date(parts[0], parts[1] - 1, parts[2]);
    if (Number.isNaN(d.getTime())) return ymd;
    return `${String(d.getDate()).padStart(2, "0")} ${MONTH_NAMES[d.getMonth()].slice(0, 3)} ${d.getFullYear()}`;
  }

  const todayDate = new Date();
  todayDate.setHours(0, 0, 0, 0);
  const todayStr = toYMD(todayDate);

  /* ---------------- Custom Select Picker ---------------- */
  const customSelectRegistry = new Map();

  function closeAllPickers(exceptEl) {
    document.querySelectorAll(".custom-select.open, .custom-date-wrap.open").forEach((el) => {
      if (el !== exceptEl) {
        el.classList.remove("open");
        const trig = el.querySelector("[aria-expanded]");
        if (trig) trig.setAttribute("aria-expanded", "false");
      }
    });
  }

  function buildCustomSelect(selectEl) {
    const wrap = document.createElement("div");
    wrap.className = "custom-select";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "custom-select-trigger";
    trigger.setAttribute("aria-haspopup", "listbox");
    trigger.setAttribute("aria-expanded", "false");
    const accessibleLabel = selectEl.getAttribute("aria-label");
    if (accessibleLabel) trigger.setAttribute("aria-label", accessibleLabel);

    const valueSpan = document.createElement("span");
    valueSpan.className = "custom-select-value";

    const chevron = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    chevron.setAttribute("viewBox", "0 0 24 24");
    chevron.setAttribute("fill", "none");
    chevron.setAttribute("stroke", "currentColor");
    chevron.setAttribute("stroke-width", "2.2");
    chevron.classList.add("custom-select-chevron");
    chevron.innerHTML = '<polyline points="6 9 12 15 18 9"/>';

    trigger.append(valueSpan, chevron);

    const menu = document.createElement("div");
    menu.className = "custom-select-menu";
    menu.setAttribute("role", "listbox");

    wrap.append(trigger, menu);
    selectEl.classList.add("native-select-hidden");
    selectEl.setAttribute("tabindex", "-1");
    selectEl.parentNode.insertBefore(wrap, selectEl.nextSibling);

    function syncOptions() {
      menu.innerHTML = "";
      const options = Array.from(selectEl.options);
      const selectedOpt = options.find((o) => o.selected) || options[0];
      valueSpan.textContent = selectedOpt ? selectedOpt.textContent : "Select";

      options.forEach((opt) => {
        const item = document.createElement("button");
        item.type = "button";
        item.className = "custom-option" + (opt.value === selectEl.value ? " selected" : "");
        item.setAttribute("role", "option");
        item.setAttribute("aria-selected", String(opt.value === selectEl.value));

        const label = document.createElement("span");
        label.textContent = opt.textContent;

        const check = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        check.setAttribute("viewBox", "0 0 24 24");
        check.setAttribute("fill", "none");
        check.setAttribute("stroke", "currentColor");
        check.setAttribute("stroke-width", "2.6");
        check.classList.add("custom-option-check");
        check.innerHTML = '<polyline points="20 6 9 17 4 12"/>';

        item.append(label, check);
        item.addEventListener("click", (e) => {
          e.stopPropagation();
          selectEl.value = opt.value;
          selectEl.dispatchEvent(new Event("change", { bubbles: true }));
          syncSelection();
          closeAllPickers();
        });
        menu.appendChild(item);
      });
    }

    function syncSelection() {
      const options = Array.from(selectEl.options);
      const selectedOpt = options.find((o) => o.value === selectEl.value) || options[0];
      valueSpan.textContent = selectedOpt ? selectedOpt.textContent : "Select";
      Array.from(menu.children).forEach((btn, idx) => {
        const isSel = options[idx] && options[idx].value === selectEl.value;
        btn.classList.toggle("selected", isSel);
        btn.setAttribute("aria-selected", String(isSel));
      });
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("open");
      closeAllPickers(wrap);
      wrap.classList.toggle("open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    selectEl.addEventListener("change", syncSelection);
    syncOptions();

    const api = { syncOptions, syncSelection };
    customSelectRegistry.set(selectEl, api);
    return api;
  }

  function setSelectValue(selectEl, val) {
    if (!selectEl) return;
    selectEl.value = val;
    const api = customSelectRegistry.get(selectEl);
    if (api) api.syncSelection();
  }

  /* ---------------- Custom Calendar Date Picker ---------------- */
  const customDateRegistry = new Map();

  function buildCustomDatePicker(inputEl) {
    const allowEmpty = inputEl.dataset.allowEmpty === "true";
    if (!allowEmpty && !inputEl.value) {
      inputEl.value = todayStr;
    }

    const wrap = document.createElement("div");
    wrap.className = "custom-date-wrap";

    const trigger = document.createElement("button");
    trigger.type = "button";
    trigger.className = "custom-date-trigger";
    trigger.setAttribute("aria-expanded", "false");

    const textSpan = document.createElement("span");
    const icon = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    icon.setAttribute("viewBox", "0 0 24 24");
    icon.setAttribute("fill", "none");
    icon.setAttribute("stroke", "currentColor");
    icon.setAttribute("stroke-width", "2");
    icon.classList.add("custom-date-icon");
    icon.innerHTML = '<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>';

    trigger.append(textSpan, icon);

    const popover = document.createElement("div");
    popover.className = "custom-calendar-popover";

    wrap.append(trigger, popover);
    inputEl.classList.add("native-select-hidden");
    inputEl.setAttribute("tabindex", "-1");
    inputEl.parentNode.insertBefore(wrap, inputEl.nextSibling);

    let viewYear = todayDate.getFullYear();
    let viewMonth = todayDate.getMonth();

    function syncLabel() {
      if (inputEl.value) {
        textSpan.className = "";
        textSpan.textContent = formatDisplayDate(inputEl.value);
      } else {
        textSpan.className = "custom-date-placeholder";
        textSpan.textContent = inputEl.placeholder || "Select Date";
      }
    }

    function renderCalendar() {
      popover.innerHTML = "";

      const header = document.createElement("div");
      header.className = "cal-header";

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "cal-nav-btn";
      prevBtn.textContent = "‹";
      prevBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        viewMonth -= 1;
        if (viewMonth < 0) {
          viewMonth = 11;
          viewYear -= 1;
        }
        renderCalendar();
      });

      const monthLabel = document.createElement("span");
      monthLabel.className = "cal-month-label";
      monthLabel.textContent = `${MONTH_NAMES[viewMonth]} ${viewYear}`;

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "cal-nav-btn";
      nextBtn.textContent = "›";
      nextBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        viewMonth += 1;
        if (viewMonth > 11) {
          viewMonth = 0;
          viewYear += 1;
        }
        renderCalendar();
      });

      header.append(prevBtn, monthLabel, nextBtn);

      const wkRow = document.createElement("div");
      wkRow.className = "cal-weekdays";
      WEEKDAYS.forEach((w) => {
        const s = document.createElement("span");
        s.textContent = w;
        wkRow.appendChild(s);
      });

      const daysGrid = document.createElement("div");
      daysGrid.className = "cal-days";

      const firstDay = new Date(viewYear, viewMonth, 1).getDay();
      const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

      for (let i = 0; i < firstDay; i += 1) {
        const spacer = document.createElement("span");
        daysGrid.appendChild(spacer);
      }

      for (let day = 1; day <= daysInMonth; day += 1) {
        const cellDate = new Date(viewYear, viewMonth, day);
        const cellYmd = toYMD(cellDate);
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "cal-day";
        btn.textContent = String(day);

        if (cellDate < todayDate) btn.disabled = true;
        if (cellYmd === todayStr) btn.classList.add("today");
        if (cellYmd === inputEl.value) btn.classList.add("selected");

        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          inputEl.value = cellYmd;
          inputEl.dispatchEvent(new Event("change", { bubbles: true }));
          syncLabel();
          closeAllPickers();
        });
        daysGrid.appendChild(btn);
      }

      const footer = document.createElement("div");
      footer.className = "cal-footer";

      const todayBtn = document.createElement("button");
      todayBtn.type = "button";
      todayBtn.className = "cal-action-link";
      todayBtn.textContent = "Today";
      todayBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        inputEl.value = todayStr;
        viewYear = todayDate.getFullYear();
        viewMonth = todayDate.getMonth();
        inputEl.dispatchEvent(new Event("change", { bubbles: true }));
        syncLabel();
        closeAllPickers();
      });

      footer.appendChild(todayBtn);

      if (allowEmpty) {
        const clearBtn = document.createElement("button");
        clearBtn.type = "button";
        clearBtn.className = "cal-action-link";
        clearBtn.textContent = "Clear";
        clearBtn.addEventListener("click", (e) => {
          e.stopPropagation();
          inputEl.value = "";
          inputEl.dispatchEvent(new Event("change", { bubbles: true }));
          syncLabel();
          closeAllPickers();
        });
        footer.appendChild(clearBtn);
      }

      popover.append(header, wkRow, daysGrid, footer);
    }

    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = !wrap.classList.contains("open");
      closeAllPickers(wrap);
      if (willOpen) {
        if (inputEl.value) {
          const [y, m] = inputEl.value.split("-").map(Number);
          if (y && m) {
            viewYear = y;
            viewMonth = m - 1;
          }
        }
        renderCalendar();
      }
      wrap.classList.toggle("open", willOpen);
      trigger.setAttribute("aria-expanded", String(willOpen));
    });

    popover.addEventListener("click", (e) => e.stopPropagation());

    syncLabel();
    const api = {
      setValue(ymd) {
        inputEl.value = ymd || "";
        syncLabel();
      }
    };
    customDateRegistry.set(inputEl, api);
    return api;
  }

  function setDateValue(inputEl, ymd) {
    if (!inputEl) return;
    const api = customDateRegistry.get(inputEl);
    if (api) api.setValue(ymd);
    else inputEl.value = ymd;
  }

  function initializeTimePicker(timeInput, periodSelect, pickerInput, pickerButton) {
    function syncPickerValue() {
      const match = TWELVE_HOUR_TIME_PATTERN.exec(timeInput.value);
      if (!match) return;
      let hour = Number(match[1]) % 12;
      if (periodSelect.value === "PM") hour += 12;
      pickerInput.value = `${String(hour).padStart(2, "0")}:${match[0].slice(-2)}`;
    }

    timeInput.addEventListener("input", syncPickerValue);
    periodSelect.addEventListener("change", syncPickerValue);
    pickerButton.addEventListener("click", () => {
      syncPickerValue();
      if (typeof pickerInput.showPicker === "function") pickerInput.showPicker();
      else {
        pickerInput.focus();
        pickerInput.click();
      }
    });
    pickerInput.addEventListener("change", () => {
      if (!pickerInput.value) return;
      const [hour24, minute] = pickerInput.value.split(":").map(Number);
      setSelectValue(periodSelect, hour24 >= 12 ? "PM" : "AM");
      timeInput.value = `${String(hour24 % 12 || 12).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    });
  }

  document.querySelectorAll("select[data-custom-select]").forEach(buildCustomSelect);
  document.querySelectorAll("input[data-custom-date]").forEach(buildCustomDatePicker);
  initializeTimePicker(
    document.getElementById("quickTimeInput"),
    document.getElementById("quickTimePeriod"),
    document.getElementById("quickTimePicker"),
    document.querySelector('[data-time-picker-button="quick"]')
  );
  initializeTimePicker(
    document.getElementById("travelTime"),
    document.getElementById("travelPeriod"),
    document.getElementById("travelTimePicker"),
    document.querySelector('[data-time-picker-button="main"]')
  );
  initializeTimePicker(
    document.getElementById("mTime"),
    document.getElementById("mTimePeriod"),
    document.getElementById("mTimePicker"),
    document.querySelector('[data-time-picker-button="modal"]')
  );

  document.addEventListener("click", () => closeAllPickers());

  /* ---------------- Hero Slider ---------------- */
  const slides = Array.from(document.querySelectorAll(".hero-slide"));
  const dots = Array.from(document.querySelectorAll(".hero-dot"));
  let currentSlide = 0;
  let slideTimer = null;

  function goToSlide(idx) {
    if (!slides.length) return;
    currentSlide = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("active", i === currentSlide));
    dots.forEach((d, i) => d.classList.toggle("active", i === currentSlide));
  }

  function resetSlideTimer() {
    if (slideTimer) clearInterval(slideTimer);
    slideTimer = setInterval(() => goToSlide(currentSlide + 1), 5500);
  }

  document.getElementById("heroPrev")?.addEventListener("click", () => {
    goToSlide(currentSlide - 1);
    resetSlideTimer();
  });
  document.getElementById("heroNext")?.addEventListener("click", () => {
    goToSlide(currentSlide + 1);
    resetSlideTimer();
  });
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      goToSlide(Number(dot.dataset.slide || 0));
      resetSlideTimer();
    });
  });
  resetSlideTimer();

  /* ---------------- Sticky Navbar & Mobile Menu ---------------- */
  const siteHeader = document.getElementById("siteHeader");
  const mobileMenuBtn = document.getElementById("mobileMenuBtn");
  const mainNav = document.getElementById("mainNav");

  window.addEventListener("scroll", () => {
    siteHeader?.classList.toggle("scrolled", window.scrollY > 30);
  });

  mobileMenuBtn?.addEventListener("click", () => {
    const open = mainNav.classList.toggle("open");
    mobileMenuBtn.setAttribute("aria-expanded", String(open));
  });

  document.querySelectorAll(".nav-link").forEach((link) => {
    link.addEventListener("click", () => {
      mainNav?.classList.remove("open");
      mobileMenuBtn?.setAttribute("aria-expanded", "false");
      document.querySelectorAll(".nav-link").forEach((l) => l.classList.remove("active"));
      link.classList.add("active");
    });
  });

  /* ---------------- Hero 4-Tab Search Dock ---------------- */
  const tabOptions = {
    packages: {
      serviceType: "Tour Package",
      options: [
        { value: "Char Dham Yatra", label: "Char Dham Yatra" },
        { value: "Mussoorie & Dhanaulti", label: "Mussoorie & Dhanaulti" },
        { value: "Rishikesh & Nainital", label: "Rishikesh & Nainital" },
        { value: "Haridwar Local Darshan", label: "Haridwar Local Darshan" }
      ]
    },
    local: {
      serviceType: "Local Taxi",
      options: [
        { value: "Haridwar Local Darshan", label: "Haridwar Local Sightseeing" },
        { value: "Rishikesh Ganga & Rafting Day Trip", label: "Haridwar to Rishikesh" },
        { value: "Custom Trip", label: "Jwalapur / Railway Station Transfer" }
      ]
    },
    outstation: {
      serviceType: "Outstation - Round Trip",
      options: [
        { value: "Outstation One Way Trip", label: "Outstation — One Way" },
        { value: "Outstation Round Trip", label: "Outstation — Round Trip" },
        { value: "Local Rental Package", label: "Outstation — Local Rental" }
      ]
    },
    fleet: {
      serviceType: "Local Taxi",
      options: [
        { value: "Maruti Suzuki Dzire", label: "Maruti Suzuki Dzire (1–4 Pax)" },
        { value: "Maruti Suzuki Ertiga", label: "Maruti Suzuki Ertiga (5–6 Pax)" },
        { value: "Toyota Innova Crysta", label: "Toyota Innova Crysta (5–6 Pax)" },
        { value: "Tempo Traveller (On Request)", label: "Tempo Traveller (On Request)" }
      ]
    }
  };

  let activeHeroTab = "packages";
  const quickServiceSelect = document.getElementById("quickServiceSelect");

  document.querySelectorAll(".search-tab").forEach((tabBtn) => {
    tabBtn.addEventListener("click", () => {
      activeHeroTab = tabBtn.dataset.tab || "packages";
      document.querySelectorAll(".search-tab").forEach((b) => {
        const isActive = b === tabBtn;
        b.classList.toggle("active", isActive);
        b.setAttribute("aria-selected", String(isActive));
      });
      const cfg = tabOptions[activeHeroTab];
      if (cfg && quickServiceSelect) {
        quickServiceSelect.innerHTML = "";
        cfg.options.forEach((opt) => {
          const o = document.createElement("option");
          o.value = opt.value;
          o.textContent = opt.label;
          quickServiceSelect.appendChild(o);
        });
        const api = customSelectRegistry.get(quickServiceSelect);
        if (api) api.syncOptions();
      }
    });
  });

  /* ---------------- Modals Helper ---------------- */
  function openModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    closeAllPickers();
    m.classList.add("open");
    m.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
  }

  function closeModal(id) {
    const m = document.getElementById(id);
    if (!m) return;
    closeAllPickers();
    m.classList.remove("open");
    m.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-close-modal]").forEach((el) => {
    el.addEventListener("click", () => closeModal(el.getAttribute("data-close-modal")));
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      closeAllPickers();
      document.querySelectorAll(".modal.open").forEach((m) => closeModal(m.id));
    }
  });

  /* ---------------- Prefill Booking Form Helper ---------------- */
  function prefillBooking({ serviceType, packageChoice, pickup, drop, date, time, period, passengers, vehicle, openPopup = false }) {
    const mainTargets = {
      serviceType: document.getElementById("serviceType"),
      packageChoice: document.getElementById("packageChoice"),
      pickupLocation: document.getElementById("pickupLocation"),
      dropLocation: document.getElementById("dropLocation"),
      travelDate: document.getElementById("travelDate"),
      travelTime: document.getElementById("travelTime"),
      travelPeriod: document.getElementById("travelPeriod"),
      passengerGroup: document.getElementById("passengerGroup"),
      vehicleChoice: document.getElementById("vehicleChoice")
    };
    const modalTargets = {
      serviceType: document.getElementById("mServiceType"),
      packageChoice: document.getElementById("mPackageChoice"),
      pickupLocation: document.getElementById("mPickup"),
      dropLocation: document.getElementById("mDrop"),
      travelDate: document.getElementById("mDate"),
      travelTime: document.getElementById("mTime"),
      travelPeriod: document.getElementById("mTimePeriod"),
      passengerGroup: document.getElementById("mPassengers"),
      vehicleChoice: document.getElementById("mVehicle")
    };

    [mainTargets, modalTargets].forEach((target) => {
      if (serviceType && target.serviceType) setSelectValue(target.serviceType, serviceType);
      if (packageChoice && target.packageChoice) {
        const hasOpt = Array.from(target.packageChoice.options).some((o) => o.value === packageChoice);
        setSelectValue(target.packageChoice, hasOpt ? packageChoice : "Custom Trip");
      }
      if (pickup !== undefined && target.pickupLocation) target.pickupLocation.value = pickup;
      if (drop !== undefined && target.dropLocation) target.dropLocation.value = drop;
      if (date && target.travelDate) setDateValue(target.travelDate, date);
      if (time && target.travelTime) target.travelTime.value = time;
      if (period && target.travelPeriod) setSelectValue(target.travelPeriod, period);
      if (passengers && target.passengerGroup) setSelectValue(target.passengerGroup, passengers);
      if (vehicle && target.vehicleChoice) setSelectValue(target.vehicleChoice, vehicle);
    });

    if (openPopup) {
      openModal("quickBookingModal");
      document.getElementById("mCustName")?.focus();
    } else {
      document.getElementById("booking")?.scrollIntoView({ behavior: "smooth" });
      setTimeout(() => document.getElementById("custName")?.focus(), 450);
    }
  }

  /* Hero Quick Search Form -> Opens Modal Form with Prefilled Data */
  document.getElementById("heroQuickForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const selVal = quickServiceSelect?.value || "Char Dham Yatra";
    const pickup = document.getElementById("quickPickupInput")?.value.trim() || "Haridwar";
    const requestedDrop = document.getElementById("quickDropInput")?.value.trim() || "";
    const date = document.getElementById("quickDateInput")?.value || todayStr;
    const time = document.getElementById("quickTimeInput")?.value || "";
    const period = document.getElementById("quickTimePeriod")?.value || "AM";
    const guests = document.getElementById("quickGuestsSelect")?.value || "1–4";

    let serviceType = tabOptions[activeHeroTab]?.serviceType || "Tour Package";
    let packageChoice = selVal;
    let vehicle = "";
    let drop = requestedDrop || selVal;

    if (activeHeroTab === "outstation") {
      if (selVal.includes("One Way")) serviceType = "Outstation - One Way";
      else if (selVal.includes("Local Rental")) serviceType = "Outstation - Local Rental";
      else serviceType = "Outstation - Round Trip";
      packageChoice = "Custom Trip";
      drop = requestedDrop;
    } else if (activeHeroTab === "fleet") {
      vehicle = selVal;
      packageChoice = "Custom Trip";
      drop = requestedDrop;
    } else if (selVal === "Char Dham Yatra") {
      serviceType = "Char Dham Yatra";
    }

    prefillBooking({
      serviceType,
      packageChoice,
      pickup,
      drop,
      date,
      time,
      period,
      passengers: guests,
      vehicle: vehicle || undefined,
      openPopup: true
    });
  });

  /* Package Cards */
  document.querySelectorAll(".package-card").forEach((card) => {
    card.addEventListener("click", () => {
      const pkg = card.dataset.package || "Char Dham Yatra";
      const cat = card.dataset.category || "Tour Package";
      prefillBooking({
        serviceType: cat,
        packageChoice: pkg,
        pickup: "Haridwar",
        drop: pkg,
        openPopup: true
      });
    });
  });

  /* Service Cards & Pills */
  document.querySelectorAll(".select-service-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cat = btn.dataset.category || "Local Taxi";
      const pkg = btn.dataset.package || "Custom Trip";
      prefillBooking({
        serviceType: cat,
        packageChoice: pkg,
        pickup: "Haridwar",
        drop: cat === "Char Dham Yatra" ? "Char Dham (Kedarnath / Badrinath / Gangotri / Yamunotri)" : "",
        openPopup: true
      });
    });
  });

  /* Fleet Cards */
  document.querySelectorAll(".select-fleet-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const vehicle = btn.dataset.vehicle || "Maruti Suzuki Dzire";
      const pax = btn.dataset.passengers || "1–4";
      prefillBooking({
        vehicle,
        passengers: pax,
        pickup: "Haridwar",
        openPopup: true
      });
    });
  });

  /* Navbar Book Online Button */
  document.getElementById("openBookingModalBtn")?.addEventListener("click", () => {
    openModal("quickBookingModal");
  });

  /* ---------------- WhatsApp Message Builder (No Booking ID) ---------------- */
  function buildWhatsappMessage(data) {
    const lines = [
      `*${BUSINESS_NAME}* — New Booking Request`,
      `--------------------------------`,
      `*Name:* ${data.name}`,
      `*Phone:* ${data.phone}`,
      `*Service Type:* ${data.serviceType}`,
      `*Package / Route:* ${data.packageChoice || "Custom"}`,
      `*Pickup:* ${data.pickup}`,
      `*Drop / Destination:* ${data.drop}`,
      `*Travel Date:* ${data.travelDate}`,
      `*Pickup Time:* ${data.travelTime} ${data.travelPeriod}`,
      data.returnDate ? `*Return Date:* ${data.returnDate}` : null,
      `*Passengers:* ${data.passengers}`,
      `*Preferred Vehicle:* ${data.vehicle}`,
      data.notes ? `*Notes:* ${data.notes}` : null,
      `--------------------------------`,
      `Sent via Trippy Tour & Travels Website`
    ].filter(Boolean);
    return lines.join("\n");
  }

  const mainForm = document.getElementById("mainBookingForm");

  /* ---------------- Form Submission & WhatsApp Redirect ---------------- */
  function validateAndRedirect(formData, errorEl, onDoneCloseModal) {
    errorEl.hidden = true;
    errorEl.textContent = "";

    const digits = formData.phone.replace(/\D/g, "");
    if (!formData.name || formData.name.length < 2) {
      errorEl.textContent = "Please enter your full name.";
      errorEl.hidden = false;
      return;
    }
    if (digits.length < 10) {
      errorEl.textContent = "Please enter a valid 10-digit mobile number.";
      errorEl.hidden = false;
      return;
    }
    if (!formData.pickup || !formData.drop || !formData.travelDate || !formData.travelTime) {
      errorEl.textContent = "Please fill in pickup location, drop destination, travel date, and pickup time.";
      errorEl.hidden = false;
      return;
    }
    if (!TWELVE_HOUR_TIME_PATTERN.test(formData.travelTime) || !["AM", "PM"].includes(formData.travelPeriod)) {
      errorEl.textContent = "Enter pickup time as HH:MM and choose AM or PM.";
      errorEl.hidden = false;
      return;
    }

    const message = buildWhatsappMessage(formData);
    lastWhatsappMessage = message;
    const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;

    if (onDoneCloseModal) closeModal(onDoneCloseModal);

    const waLink = document.getElementById("manualWhatsappLink");
    if (waLink) waLink.href = waUrl;
    openModal("bookingSuccessModal");

    const popup = window.open(waUrl, "_blank", "noopener,noreferrer");
    if (!popup) {
      window.location.href = waUrl;
    }
  }

  mainForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    validateAndRedirect(
      {
        name: document.getElementById("custName").value.trim(),
        phone: document.getElementById("custPhone").value.trim(),
        serviceType: document.getElementById("serviceType").value,
        packageChoice: document.getElementById("packageChoice").value,
        pickup: document.getElementById("pickupLocation").value.trim(),
        drop: document.getElementById("dropLocation").value.trim(),
        travelDate: document.getElementById("travelDate").value,
        travelTime: document.getElementById("travelTime").value,
        travelPeriod: document.getElementById("travelPeriod").value,
        returnDate: document.getElementById("returnDate").value,
        passengers: document.getElementById("passengerGroup").value,
        vehicle: document.getElementById("vehicleChoice").value,
        notes: document.getElementById("tripNotes").value.trim()
      },
      document.getElementById("formError"),
      null
    );
  });

  document.getElementById("modalBookingForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    validateAndRedirect(
      {
        name: document.getElementById("mCustName").value.trim(),
        phone: document.getElementById("mCustPhone").value.trim(),
        serviceType: document.getElementById("mServiceType").value,
        packageChoice: document.getElementById("mPackageChoice").value,
        pickup: document.getElementById("mPickup").value.trim(),
        drop: document.getElementById("mDrop").value.trim(),
        travelDate: document.getElementById("mDate").value,
        travelTime: document.getElementById("mTime").value,
        travelPeriod: document.getElementById("mTimePeriod").value,
        returnDate: "",
        passengers: document.getElementById("mPassengers").value,
        vehicle: document.getElementById("mVehicle").value,
        notes: document.getElementById("mNotes").value.trim()
      },
      document.getElementById("modalFormError"),
      "quickBookingModal"
    );
  });

  document.getElementById("copyWhatsappMsgBtn")?.addEventListener("click", async () => {
    if (!lastWhatsappMessage) return;
    try {
      await navigator.clipboard.writeText(lastWhatsappMessage);
      const btn = document.getElementById("copyWhatsappMsgBtn");
      if (btn) {
        const orig = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(() => (btn.textContent = orig), 2000);
      }
    } catch {
      // Clipboard blocked in non-HTTPS contexts
    }
  });

  /* ---------------- Init ---------------- */
  const yearEl = document.getElementById("currentYear");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());


  /* ---------------- Coverage Slider ---------------- */
  const covSlides = Array.from(document.querySelectorAll(".coverage-slide"));
  if (covSlides.length) {
    let ci = 0;
    setInterval(() => {
      covSlides[ci].classList.remove("active");
      ci = (ci + 1) % covSlides.length;
      covSlides[ci].classList.add("active");
    }, 3000);
  }

})();
