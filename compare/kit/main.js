/* ==========================================================================
   FT online — Interactive Behavior & Link Config
   ========================================================================== */

// Fill these before launch; empty values show a clear preview notification.
const LINKS = {
  bot: "",
  trainer: "",
  offer: "",
  privacy: ""
};

/* --------------------------------------------------------------------------
   1. Hero Phone Interactive Demo ("Заменить", "👍", "Сделано ✓")
   Uses real FT online exercise cards from Alexander's database.
   -------------------------------------------------------------------------- */
const HERO_EXERCISES = [
  {
    comment:
      "Вторым движением на грудь сделаем бабочку в пэк дэк. После жимов самое то. Держи локти чуть выше кистей, своди за счёт усилия груди, не рывком.",
    dur: "0:48 · видео техники",
    name: "Сведения в тренажёре «бабочка»",
    sets: "15–20 повторений × 3 подхода",
    rest: "75–90 сек",
    focus: "Грудь",
    errors: "Опущенные локти, рывки корпусом"
  },
  {
    comment:
      "Заменил тренажёр на гантели. Тут важно правильно держать локти и кисти: в нижней точке локти смотрят в пол, а кисти в потолок. Почувствуешь хорошее натяжение грудных.",
    dur: "0:55 · видео техники",
    name: "Разведения гантелей на ровной лавке",
    sets: "12–15 повторений × 3 подхода",
    rest: "75–90 сек",
    focus: "Грудь",
    errors: "Уведение локтей к коленям, сгибание рук"
  }
];

function initHeroPhone() {
  let idx = 0;
  const swapBtn = document.getElementById("hero-swap-btn");
  const likeBtn = document.getElementById("hero-like-btn");
  const doneBtn = document.getElementById("hero-done-btn");
  const hintEl = document.getElementById("hero-demo-hint");

  if (!swapBtn || !likeBtn || !doneBtn) return;

  const fields = {
    comment: document.getElementById("hero-ex-comment"),
    dur: document.getElementById("hero-ex-dur"),
    name: document.getElementById("hero-ex-name"),
    sets: document.getElementById("hero-ex-sets"),
    rest: document.getElementById("hero-ex-rest"),
    focus: document.getElementById("hero-ex-focus"),
    errors: document.getElementById("hero-ex-errors")
  };

  swapBtn.addEventListener("click", () => {
    idx = (idx + 1) % HERO_EXERCISES.length;
    const ex = HERO_EXERCISES[idx];
    fields.comment.textContent = ex.comment;
    fields.dur.textContent = ex.dur;
    fields.name.textContent = ex.name;
    fields.sets.textContent = ex.sets;
    fields.rest.textContent = ex.rest;
    fields.focus.textContent = ex.focus;
    fields.errors.textContent = ex.errors;
    doneBtn.setAttribute("aria-pressed", "false");
    if (hintEl) {
      hintEl.textContent =
        idx === 1
          ? "Тренажёр заменён на аналог с гантелями. Нажми ещё раз, чтобы вернуть «бабочку»"
          : "Вернули «бабочку». Так замена работает прямо в зале за одну секунду";
    }
  });

  likeBtn.addEventListener("click", () => {
    const next = likeBtn.getAttribute("aria-pressed") !== "true";
    likeBtn.setAttribute("aria-pressed", String(next));
    if (hintEl && next) {
      hintEl.textContent = "Лайк сохранён — бот будет чаще предлагать это движение";
    }
  });

  doneBtn.addEventListener("click", () => {
    const next = doneBtn.getAttribute("aria-pressed") !== "true";
    doneBtn.setAttribute("aria-pressed", String(next));
    if (hintEl && next) {
      hintEl.textContent = "Подходы отмечены — в боте сразу приходит следующее упражнение";
    }
  });
}

/* --------------------------------------------------------------------------
   2. Three Butterflies Accessible Tabs (MWG Tabs + beforematch + keyboard)
   -------------------------------------------------------------------------- */
function initButterflyTabs() {
  const tablist = document.querySelector(".tablist");
  if (!tablist) return;

  const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
  const panels = tabs.map((t) => document.getElementById(`panel-${t.dataset.tab}`));

  function activateTab(targetTab, { moveFocus = false } = {}) {
    tabs.forEach((tab, i) => {
      const isSelected = tab === targetTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.toggleAttribute("focusgroupstart", isSelected);
      tab.tabIndex = isSelected ? 0 : -1;

      const panel = panels[i];
      if (!panel) return;
      if (isSelected) {
        panel.hidden = false;
        panel.tabIndex = 0;
      } else {
        panel.hidden = "until-found";
        panel.removeAttribute("tabindex");
      }
    });

    targetTab.scrollIntoView({ block: "nearest", inline: "nearest" });
    if (moveFocus) targetTab.focus();
  }

  // Initialize roving tabindex fallback for browsers without native focusgroup
  tabs.forEach((tab) => {
    const selected = tab.getAttribute("aria-selected") === "true";
    tab.tabIndex = selected ? 0 : -1;

    tab.addEventListener("click", () => activateTab(tab));

    tab.addEventListener("keydown", (event) => {
      const currentIndex = tabs.indexOf(tab);
      let nextIndex = null;

      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      else if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      else if (event.key === "Home") nextIndex = 0;
      else if (event.key === "End") nextIndex = tabs.length - 1;

      if (nextIndex !== null) {
        event.preventDefault();
        activateTab(tabs[nextIndex], { moveFocus: true });
      }
    });
  });

  // Sync tab selection when native Find-in-Page reveals a hidden="until-found" panel
  panels.forEach((panel, i) => {
    if (!panel) return;
    panel.addEventListener("beforematch", () => {
      activateTab(tabs[i]);
    });
  });
}

/* --------------------------------------------------------------------------
   3. Interactive Profile & Hall Situations (Grounded in Sanya's CSV & Miro)
   -------------------------------------------------------------------------- */
const SITUATIONS = {
  injuries: {
    tag: "Профиль · ограничения",
    title: "Травмы: поясница, колени, плечи, локти",
    body: "Отмечаешь проблемные зоны в профиле, и я убираю из выдачи упражнения с травмоопасной нагрузкой на эти области. Если какое-то движение всё равно даёт дискомфорт, жмёшь «Заменить» и сразу получаешь безопасный аналог.",
    effect: "исключаются рискованные нагрузки на выбранные зоны + работает кнопка «Заменить»"
  },
  under18: {
    tag: "Профиль · возраст до 18",
    title: "Возраст до 18 лет",
    body: "Адаптирую программу под растущий организм. Убираю тяжёлые осевые нагрузки на позвоночник, чтобы не нарушать геометрию ещё гибкого скелета, и ставлю упор на технику и безопасную базу.",
    effect: "убираем тяжёлую осевую нагрузку, фокус на технику и пропорциональное развитие"
  },
  over50: {
    tag: "Профиль · возраст 50+",
    title: "Возраст старше 50 лет",
    body: "Снижаю ударную нагрузку на суставы и позвоночник, оставляю понятные и контролируемые траектории. Работаем в комфортном объёме, чтобы тело становилось сильнее без перегруза и откатов.",
    effect: "щадящий подбор движений для суставов и связок с нормальным восстановлением"
  },
  beginner: {
    tag: "Профиль · стаж",
    title: "Первый раз в зале или большой перерыв",
    body: "Выбираешь стаж «Без опыта» — бот оставляет базовые, понятные и травмобезопасные движения. В первом сообщении я скажу, сколько разминочных подходов сделать, а в коротком видео покажу, как сесть и настроить тренажёр.",
    effect: "базовые движения без сложной акробатики + подсказки по разминке и весу"
  },
  technique: {
    tag: "Ситуация в зале",
    title: "У меня плохая техника, боюсь делать криво",
    body: "В каждом упражнении есть короткое видео, где я сам показываю движение, и блок «Частые ошибки». Я прямо пишу в комментарии: перечитай ошибки после первого подхода и проверь себя. За пару недель техника встаёт на место.",
    effect: "видео 30–60 сек + чек-лист ошибок в карточке + акценты в моём комментарии"
  },
  plateau: {
    tag: "Ситуация в зале",
    title: "Застрял на одних весах и форме",
    body: "В боте чередуются классические стили (тяжёлая база, академическая работа, памп, дроп-сеты) и понятная вилка повторений. Делаешь чисто больше верхней границы — накидывай вес. А если два месяца работаешь по плану и прогресс стоит — пишешь мне на личный разбор.",
    effect: "вариативность методик + правило вилки повторений + личный разбор при застое"
  },
  chaos: {
    tag: "Ситуация в зале",
    title: "Тренировки хаотичны, нет системы",
    body: "Все тренировки идут в выстроенном порядке с учётом восстановления групп мышц. Для мужчин и женщин свои акценты и пропорции. Тебе больше не нужно думать в раздевалке, с какого тренажёра начать сегодня.",
    effect: "готовый порядок тренировок на каждую сессию без случайных упражнений"
  },
  busy: {
    tag: "Ситуация в зале",
    title: "Нужный тренажёр занят или его нет в зале",
    body: "Вечером в зале постоянно очередь на скамью или кроссовер. Нажимаешь «Заменить» прямо под карточкой упражнения — бот сразу подбирает равнозначное движение на ту же группу мышц. А лайки и дизлайки со временем подстраивают базу под тебя.",
    effect: "мгновенная равнозначная замена в один клик + адаптация через 👍 / 👎"
  }
};

function initProfileWorkbench() {
  const chips = Array.from(document.querySelectorAll(".sit-chip"));
  const tagEl = document.getElementById("sit-tag");
  const titleEl = document.getElementById("sit-title");
  const bodyEl = document.getElementById("sit-body");
  const effectEl = document.getElementById("sit-effect");

  if (!chips.length || !titleEl) return;

  chips.forEach((chip) => {
    chip.addEventListener("click", () => {
      const key = chip.dataset.sit;
      const data = SITUATIONS[key];
      if (!data) return;

      chips.forEach((c) => c.setAttribute("aria-pressed", String(c === chip)));
      tagEl.textContent = data.tag;
      titleEl.textContent = data.title;
      bodyEl.textContent = data.body;
      effectEl.innerHTML = "";
      const prefix = document.createElement("span");
      prefix.textContent = "В боте: ";
      effectEl.append(prefix, document.createTextNode(data.effect));
    });
  });
}

/* --------------------------------------------------------------------------
   4. Accessible Toast Notification (MWG popover="manual" + fallback)
   -------------------------------------------------------------------------- */
let lastTrigger = null;
let toastTimer = null;

function announceForScreenReaders(message) {
  if (typeof document.ariaNotify === "function") {
    document.ariaNotify(message);
    return;
  }
  const live = document.getElementById("sr-live");
  if (!live) return;
  live.textContent = "";
  window.requestAnimationFrame(() => {
    live.textContent = message;
  });
}

function showToast(message, triggerEl) {
  const toast = document.getElementById("site-toast");
  const msgEl = document.getElementById("toast-message");
  if (!toast || !msgEl) return;

  lastTrigger = triggerEl || document.activeElement;
  msgEl.textContent = message;
  announceForScreenReaders(message);

  const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
  if (supportsPopover) {
    if (!toast.matches(":popover-open")) {
      toast.showPopover();
    }
  } else {
    toast.classList.add("is-open");
  }

  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => {
    // Pause auto-dismiss if keyboard focus is inside the toast
    if (toast.contains(document.activeElement)) return;
    hideToast(false);
  }, 4500);
}

function hideToast(returnFocus = true) {
  const toast = document.getElementById("site-toast");
  if (!toast) return;
  window.clearTimeout(toastTimer);

  const supportsPopover = Object.hasOwn(HTMLElement.prototype, "popover");
  if (supportsPopover) {
    if (toast.matches(":popover-open")) {
      toast.hidePopover();
    }
  } else {
    toast.classList.remove("is-open");
  }

  if (returnFocus && lastTrigger && typeof lastTrigger.focus === "function") {
    lastTrigger.focus();
  }
}

function initLinksAndToast() {
  const toast = document.getElementById("site-toast");
  if (toast) {
    const closeBtn = toast.querySelector(".toast-close");
    if (closeBtn) {
      closeBtn.addEventListener("click", () => hideToast(true));
    }
  }

  const params = new URLSearchParams(window.location.search);
  const utmSource = (params.get("utm_source") || "").replace(/[^a-zA-Z0-9_-]/g, "");

  document.querySelectorAll("[data-cta]").forEach((el) => {
    el.addEventListener("click", (event) => {
      const slot = el.dataset.cta;
      const isTrainer = slot === "trainer" || slot === "footer_trainer";
      const base = isTrainer ? LINKS.trainer : LINKS.bot;

      if (!base) {
        event.preventDefault();
        const text = isTrainer
          ? "Прямая ссылка на Telegram Александра подключится перед запуском."
          : "Ссылка на Telegram-бота подключится перед запуском (сейчас режим превью).";
        showToast(text, el);
        return;
      }

      if (!isTrainer) {
        const startParam = utmSource ? `${slot}-${utmSource}` : slot;
        const sep = base.includes("?") ? "&" : "?";
        el.setAttribute("href", `${base}${sep}start=${encodeURIComponent(startParam)}`);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      } else {
        el.setAttribute("href", base);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });
  });

  document.querySelectorAll("[data-doc]").forEach((el) => {
    el.addEventListener("click", (event) => {
      const key = el.dataset.doc;
      const url = LINKS[key];
      if (!url) {
        event.preventDefault();
        showToast("Документы (оферта и политика) подключатся перед публикацией.", el);
      } else {
        el.setAttribute("href", url);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
      }
    });
  });
}

/* --------------------------------------------------------------------------
   5. Mobile Sticky CTA Bar (appears only between Hero and Pricing)
   -------------------------------------------------------------------------- */
function initMobileSticky() {
  const sticky = document.getElementById("mobile-sticky");
  const heroAnchor = document.getElementById("hero-cta-anchor");
  const pricing = document.getElementById("pricing");
  const finalCta = document.querySelector(".final-cta");
  if (!sticky || !heroAnchor || !pricing) return;

  let heroVisible = true;
  let bottomVisible = false;

  function sync() {
    const shouldShow = !heroVisible && !bottomVisible;
    sticky.hidden = !shouldShow;
    document.body.classList.toggle("has-sticky-bar", shouldShow);
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.target === heroAnchor) heroVisible = entry.isIntersecting;
        else bottomVisible = entry.isIntersecting || bottomVisible;
      }
      // Recalculate bottomVisible cleanly from current bounds
      const pRect = pricing.getBoundingClientRect();
      const fRect = finalCta ? finalCta.getBoundingClientRect() : null;
      const vh = window.innerHeight;
      bottomVisible =
        (pRect.top < vh && pRect.bottom > 0) ||
        (fRect ? fRect.top < vh && fRect.bottom > 0 : false);
      sync();
    },
    { threshold: 0.05 }
  );

  observer.observe(heroAnchor);
  observer.observe(pricing);
  if (finalCta) observer.observe(finalCta);
}

/* --------------------------------------------------------------------------
   Boot
   -------------------------------------------------------------------------- */
document.addEventListener("DOMContentLoaded", () => {
  initHeroPhone();
  initButterflyTabs();
  initProfileWorkbench();
  initLinksAndToast();
  initMobileSticky();
});
