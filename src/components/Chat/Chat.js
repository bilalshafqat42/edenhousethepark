"use client";

import Image from "next/image";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import PhoneField from "@/components/PhoneField/PhoneField";

import { gsap, useGSAP } from "@/lib/gsap";
import { isWithinBusinessHours } from "@/lib/time/businessHours";
import { checkMobileNumber } from "@/lib/mobile-number";
import {
  EMAIL_MAX_LENGTH,
  NAME_MAX_LENGTH,
  validateEdenLead,
} from "@/lib/validation/edenLead";
import { createWhatsAppLink } from "@/lib/whatsapp/createWhatsAppLink";
import { newSubmissionId } from "@/lib/submission-id";
import { CONSENT_EVENT, readConsent } from "@/lib/consent";
import { trackEvent } from "@/lib/analytics";
import { captureCampaignTracking, trackingFields } from "@/lib/campaign-tracking";
import { detectPhoneCountry } from "@/lib/phone-country";

import ChatMessage from "./ChatMessage";
import PhoneTextInput from "./PhoneTextInput";
import {
  AUTO_OPEN,
  BROKER_LINKS,
  BUDGET_BRACKETS,
  BUSINESS_HOURS,
  BUTTON_ORDER_BY_STAGE,
  DEFAULT_CALL_NUMBER,
  DEFAULT_LANGUAGE,
  DEFAULT_PHONE_COUNTRY,
  DEFAULT_WHATSAPP_NUMBER,
  HEADER_SUBTITLE,
  PINNED_PHONE_COUNTRIES,
  PINNED_PHONE_CALLING_CODES,
  PROJECT_NAME,
  PROJECT_SHORT_NAME,
  ROLES,
  SEARCH_STAGES,
  SLOT_WINDOWS,
  STRINGS,
  TEASER,
  UNIT_TYPES,
  fillTemplate,
  findLabel,
  getCloseVariant,
} from "./chatFlow";

// A failure whose message the server wrote for the visitor.
class ServerMessageError extends Error {}

/*
 * The phone library, once PhoneField has loaded it (the same module, so no
 * second download). Until then only the pinned countries' calling codes are
 * known, which is enough for the "+code" fix in PhoneTextInput.
 */
let phoneLibrary = null;

function callingCodeFor(country) {
  if (PINNED_PHONE_CALLING_CODES[country]) return PINNED_PHONE_CALLING_CODES[country];
  try {
    return phoneLibrary?.getCountryCallingCode(country) ?? "";
  } catch {
    return "";
  }
}

// sessionStorage key: the teaser has been shown in this visit.
const TEASER_SEEN_KEY = "eh-chat-teaser-seen";
import styles from "./Chat.module.css";

/*
 * Toggle hover growth is 10%.
 *
 * Applied by releasing a down-scale rather than scaling past 1: the
 * .toggleVisual box is laid out at 110% of the button and held at
 * 1 / 1.1 at rest, so the SVG is rasterised at its largest on-screen
 * size and hover only removes the shrink. Growing past 1 instead
 * would stretch a raster captured at the smaller size and the icon
 * would go soft on the way up. Matches BackToTop.
 */
const TOGGLE_GROWTH = 1.1;
const TOGGLE_REST_SCALE = 1 / TOGGLE_GROWTH;
const TOGGLE_HOVER_SCALE = 1;

const WIDGET_STATE = {
  CLOSED: "closed",
  CHAT: "chat",
};

const CHAT_STEP = {
  ROLE: "role",
  SEARCH_STAGE: "search-stage",
  BEDROOMS: "bedrooms",
  BUDGET: "budget",
  COMPANY: "company",
  FIRST_NAME: "first-name",
  LAST_NAME: "last-name",
  PHONE: "phone",
  EMAIL: "email",
  SUBMITTING: "submitting",
  CLOSE: "close",
  ERROR: "error",
};

const TEXT_INPUT_STEPS = [
  CHAT_STEP.COMPANY,
  CHAT_STEP.FIRST_NAME,
  CHAT_STEP.LAST_NAME,
  CHAT_STEP.EMAIL,
];

// Mirrors the spec's step list (welcome, q_intent, q_bedrooms, q_budget,
// [q_company], q_name, q_phone, q_email) for the header progress dots.
// First/last name share one dot since they're one logical "q_name" step.
const BUYER_PROGRESS_STEPS = [
  CHAT_STEP.ROLE,
  CHAT_STEP.SEARCH_STAGE,
  CHAT_STEP.BEDROOMS,
  CHAT_STEP.BUDGET,
  CHAT_STEP.FIRST_NAME,
  CHAT_STEP.PHONE,
  CHAT_STEP.EMAIL,
];

const BROKER_PROGRESS_STEPS = [
  CHAT_STEP.ROLE,
  CHAT_STEP.SEARCH_STAGE,
  CHAT_STEP.BEDROOMS,
  CHAT_STEP.BUDGET,
  CHAT_STEP.COMPANY,
  CHAT_STEP.FIRST_NAME,
  CHAT_STEP.PHONE,
  CHAT_STEP.EMAIL,
];

function createInitialLeadData(projectName) {
  return {
    project: projectName,
    source: "Eden House The Park Website Chatbot",

    role: "",
    searchStage: "",
    unitType: "",
    budgetBracket: "",

    company: "",
    firstName: "",
    lastName: "",
    phone: "",
    email: "",

    consent: false,
  };
}

function createMessage({ type = "bot", text, meta }) {
  const randomId =
    typeof crypto !== "undefined" && typeof crypto.randomUUID === "function"
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

  return {
    id: randomId,
    type,
    text,
    meta,
  };
}

function buildInitialMessages(strings, fillProject) {
  return [
    createMessage({
      text: fillProject(strings.greetingTitle),
      meta: strings.metaBot,
    }),
    createMessage({ text: strings.greetingSubtitle, meta: strings.metaBot }),
    createMessage({ text: strings.roleQuestion, meta: strings.metaBot }),
  ];
}

/*
 * The current weekday and minutes since midnight in the business-hours
 * timezone (Asia/Dubai), whatever timezone the visitor's device is in.
 * hourCycle "h23" rather than hour12:false, which some engines render as
 * "24" at midnight.
 */
function getBusinessClock(date) {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: BUSINESS_HOURS.timezone,
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date);

  const read = (type) => parts.find((part) => part.type === type)?.value;
  const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  return {
    weekday: weekdays.indexOf(read("weekday")),
    minutes: Number(read("hour")) * 60 + Number(read("minute")),
  };
}

const DAY_MS = 24 * 60 * 60 * 1000;

/*
 * The day a call-back window next falls on: today if it is a working
 * day and the window has not started yet, otherwise the next working day
 * (Mon to Fri, from BUSINESS_HOURS). This used to say "Tomorrow" for
 * every slot, which was wrong on a Friday evening (the next window is
 * Monday) and before 10 AM on a working day (the morning window is
 * today).
 */
function describeSlotDay(window, language, strings, now) {
  const { weekday, minutes } = getBusinessClock(now);
  const [startHour, startMinute] = window.start.split(":").map(Number);
  const startMinutes = startHour * 60 + startMinute;

  let offset = 0;

  while (offset < 7) {
    const day = (weekday + offset) % 7;

    if (
      BUSINESS_HOURS.workdays.includes(day) &&
      (offset > 0 || minutes < startMinutes)
    ) {
      break;
    }

    offset += 1;
  }

  if (offset === 0) {
    return strings.slotTodayLabel;
  }

  if (offset === 1) {
    return strings.slotTomorrowLabel;
  }

  /*
   * Asia/Dubai has no daylight saving, so whole days of milliseconds
   * land on the right calendar day there.
   */
  return new Intl.DateTimeFormat(language === "ar" ? "ar" : "en-GB", {
    timeZone: BUSINESS_HOURS.timezone,
    weekday: "long",
  }).format(new Date(now.getTime() + offset * DAY_MS));
}

/*
 * "We Are Online" is only true inside business hours. Re-checked every
 * minute so an open page drops the badge at 6 PM. The server render says
 * offline: it cannot know the visitor's moment, and showing the badge
 * only once the client confirms is the direction that never overclaims.
 */
function subscribeToBusinessHours(onChange) {
  const timer = window.setInterval(onChange, 60 * 1000);

  return () => window.clearInterval(timer);
}

function getIsOnline() {
  return isWithinBusinessHours(BUSINESS_HOURS);
}

function getIsOnlineOnServer() {
  return false;
}

function formatSlotWindowLabel(window, language, strings, now) {
  const formatTime = (time) => {
    const [hour, minute] = time.split(":").map(Number);

    if (language === "ar") {
      return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
    }

    const period = hour >= 12 ? "PM" : "AM";
    const hour12 = hour % 12 === 0 ? 12 : hour % 12;

    return `${hour12}:${String(minute).padStart(2, "0")} ${period}`;
  };

  return `${formatTime(window.start)} – ${formatTime(window.end)} ${describeSlotDay(window, language, strings, now)}`;
}

/*
 * The answer buttons with their wording from the panel's Chat Text sections
 * (`copy[language].labels` / `.brokerLabels`); ids stay as in chatFlow.js.
 */
function withLabels(items, group, copy) {
  return items.map((item) => ({
    ...item,
    label: {
      en: copy?.en?.labels?.[group]?.[item.id] ?? item.label.en,
      ar: copy?.ar?.labels?.[group]?.[item.id] ?? item.label.ar,
    },
    ...(item.brokerLabel
      ? {
          brokerLabel: {
            en: copy?.en?.brokerLabels?.[group]?.[item.id] ?? item.brokerLabel.en,
            ar: copy?.ar?.brokerLabels?.[group]?.[item.id] ?? item.brokerLabel.ar,
          },
        }
      : {}),
  }));
}

/*
 * Settings and wording come from the admin panel (Chat Widget, Chat Text
 * English/Arabic) as plain text, via page.js; every prop falls back to the
 * defaults in chatFlow.js.
 */
export default function Chat({
  agentPhotoSquare = "/images/agent/avatar-square.webp",
  projectName: projectNameProp = PROJECT_NAME,
  projectShortName: projectShortNameProp = PROJECT_SHORT_NAME,
  callNumber: callNumberProp = "",
  whatsappNumber: whatsappNumberProp = "",
  teaser = TEASER,
  brokerLinks = BROKER_LINKS,
  copy = null,
}) {
  const projectName = projectNameProp || PROJECT_NAME;
  const projectShortName = projectShortNameProp || PROJECT_SHORT_NAME;
  const allStrings = useMemo(
    () => ({ en: copy?.en?.strings ?? STRINGS.en, ar: copy?.ar?.strings ?? STRINGS.ar }),
    [copy],
  );
  const headerSubtitle = useMemo(
    () => ({ en: copy?.en?.headerSubtitle ?? HEADER_SUBTITLE.en, ar: copy?.ar?.headerSubtitle ?? HEADER_SUBTITLE.ar }),
    [copy],
  );
  const roles = useMemo(() => withLabels(ROLES, "role", copy), [copy]);
  const searchStages = useMemo(() => withLabels(SEARCH_STAGES, "stage", copy), [copy]);
  const unitTypes = useMemo(() => withLabels(UNIT_TYPES, "unit", copy), [copy]);
  const budgetBrackets = useMemo(() => withLabels(BUDGET_BRACKETS, "budget", copy), [copy]);

  const [widgetState, setWidgetState] = useState(WIDGET_STATE.CLOSED);
  const [language, setLanguage] = useState(DEFAULT_LANGUAGE);

  const strings = allStrings[language];
  const isRtl = language === "ar";

  /*
   * Every string in STRINGS/TEASER/WHATSAPP_TEMPLATES that names the
   * project carries a {{project_name}}/{{project_short}} token. This is
   * the one place they are filled in (PROJECT_NAME in chatFlow.js until
   * the admin panel supplies it).
   */
  const fillProject = useCallback(
    (text) =>
      fillTemplate(text, {
        project_name: projectName,
        project_short: projectShortName,
      }),
    [projectName, projectShortName],
  );

  const [chatStep, setChatStep] = useState(CHAT_STEP.ROLE);
  const [leadData, setLeadData] = useState(() =>
    createInitialLeadData(projectName),
  );

  const [messages, setMessages] = useState(() =>
    buildInitialMessages(allStrings[DEFAULT_LANGUAGE], fillProject),
  );

  const [inputValue, setInputValue] = useState("");
  const [fieldError, setFieldError] = useState("");
  const [submissionError, setSubmissionError] = useState("");
  const [reference, setReference] = useState("");

  const [closeVariant, setCloseVariant] = useState("");
  const [slotState, setSlotState] = useState("idle");
  const [confirmedSlotLabel, setConfirmedSlotLabel] = useState("");
  /*
   * The moment the slot buttons are worked out from, captured when the
   * lead is saved (an event, not a render) so the labels stay stable
   * while the visitor is choosing.
   */
  const [slotReferenceTime, setSlotReferenceTime] = useState(0);

  const isOnline = useSyncExternalStore(
    subscribeToBusinessHours,
    getIsOnline,
    getIsOnlineOnServer,
  );

  const [showTeaser, setShowTeaser] = useState(false);
  const [teaserDismissed, setTeaserDismissed] = useState(false);
  const [teaserLeaving, setTeaserLeaving] = useState(false);

  /* The country the visitor picked in the phone field (null = the detected default). */
  const [phoneCountry, setPhoneCountry] = useState(null);
  /* The visitor's country from Cloudflare (/api/visitor-country), or null. */
  const [ipCountry, setIpCountry] = useState(null);
  const countryRequestedRef = useRef(false);

  const chatRef = useRef(null);
  const messageListRef = useRef(null);

  const toggleButtonRef = useRef(null);
  const toggleVisualRef = useRef(null);

  const messageInputRef = useRef(null);

  const isFirstRenderRef = useRef(true);
  const previousWidgetStateRef = useRef(WIDGET_STATE.CLOSED);
  // Set once the visitor opens or closes the chat: it then never opens by itself
  const visitorTouchedChatRef = useRef(false);

  const isOpen = widgetState !== WIDGET_STATE.CLOSED;
  const showComposer = TEXT_INPUT_STEPS.includes(chatStep);

  const currentInput = useMemo(() => {
    switch (chatStep) {
      case CHAT_STEP.COMPANY:
        return {
          name: "company",
          type: "text",
          placeholder: strings.companyPlaceholder,
          ariaLabel: strings.companyQuestion,
          autoComplete: "organization",
        };

      case CHAT_STEP.FIRST_NAME:
        return {
          name: "firstName",
          type: "text",
          placeholder: strings.firstNamePlaceholder,
          ariaLabel: strings.firstNameFieldLabel,
          autoComplete: "given-name",
        };

      case CHAT_STEP.LAST_NAME:
        return {
          name: "lastName",
          type: "text",
          placeholder: strings.lastNamePlaceholder,
          ariaLabel: strings.lastNameFieldLabel,
          autoComplete: "family-name",
        };

      case CHAT_STEP.EMAIL:
        return {
          name: "email",
          type: "email",
          placeholder: strings.emailPlaceholder,
          ariaLabel: strings.emailQuestion,
          autoComplete: "email",
          inputMode: "email",
        };

      default:
        return null;
    }
  }, [chatStep, strings]);

  const selectedUnitTypeLabel = useMemo(
    () => findLabel(unitTypes, leadData.unitType, language),
    [leadData.unitType, language, unitTypes],
  );

  const progressSteps =
    leadData.role === "broker" ? BROKER_PROGRESS_STEPS : BUYER_PROGRESS_STEPS;

  const progressIndex = progressSteps.indexOf(
    chatStep === CHAT_STEP.LAST_NAME ? CHAT_STEP.FIRST_NAME : chatStep,
  );

  const showProgressDots = progressIndex !== -1;

  const appendMessage = useCallback(
    (message) => {
      setMessages((currentMessages) => [
        ...currentMessages,
        createMessage({
          ...message,
          meta:
            message.meta ??
            (message.type === "visitor"
              ? strings.metaVisitor
              : strings.metaBot),
        }),
      ]);
    },
    [strings],
  );

  const resetChat = useCallback(() => {
    setChatStep(CHAT_STEP.ROLE);
    setLeadData(createInitialLeadData(projectName));
    setMessages(buildInitialMessages(allStrings[language], fillProject));

    setInputValue("");
    setFieldError("");
    setSubmissionError("");
    setReference("");
    setCloseVariant("");
    setSlotState("idle");
    setConfirmedSlotLabel("");
  }, [language, fillProject, projectName, allStrings]);

  const toggleLanguage = useCallback(() => {
    const next = language === "en" ? "ar" : "en";
    setLanguage(next);

    // Nothing answered yet: show the opening messages in the new language.
    // Once the visitor has answered, earlier messages stay as they were.
    if (chatStep === CHAT_STEP.ROLE) {
      setMessages(buildInitialMessages(allStrings[next], fillProject));
    }
  }, [language, chatStep, fillProject, allStrings]);

  // The launcher opens straight into the first question (Eden House The Park chat steps)
  const handleToggleClick = useCallback(() => {
    visitorTouchedChatRef.current = true;
    setWidgetState((currentState) => {
      if (currentState === WIDGET_STATE.CLOSED) {
        trackEvent("chat_open", { trigger: "toggle_button" });
        return WIDGET_STATE.CHAT;
      }
      return WIDGET_STATE.CLOSED;
    });
  }, []);

  const closeWidget = useCallback(() => {
    visitorTouchedChatRef.current = true;
    if (chatRef.current?.contains(document.activeElement)) {
      document.activeElement instanceof HTMLElement &&
        document.activeElement.blur();
    }

    setWidgetState(WIDGET_STATE.CLOSED);
  }, []);

  const restartChat = useCallback(() => {
    resetChat();
    setWidgetState(WIDGET_STATE.CHAT);
  }, [resetChat]);

  useEffect(() => {
    if (!isOpen) {
      return undefined;
    }

    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        closeWidget();
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeWidget]);

  useEffect(() => {
    if (!teaser.enabled || isOpen || teaserDismissed) {
      return undefined;
    }

    // Once per visit: not again after a reload in the same tab.
    try {
      if (window.sessionStorage.getItem(TEASER_SEEN_KEY)) {
        return undefined;
      }
    } catch {
      // Storage blocked (private mode): the teaser simply shows as usual.
    }

    const revealTeaser = () => {
      setShowTeaser(true);
      try {
        window.sessionStorage.setItem(TEASER_SEEN_KEY, "1");
      } catch {
        // See above.
      }
    };

    const timer = window.setTimeout(revealTeaser, teaser.delaySeconds * 1000);

    const handleScroll = () => {
      const scrollable =
        document.documentElement.scrollHeight - window.innerHeight;

      if (scrollable <= 0) {
        return;
      }

      const scrolledPercent = (window.scrollY / scrollable) * 100;

      if (scrolledPercent >= teaser.scrollPercent) {
        revealTeaser();
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [isOpen, teaserDismissed, teaser.enabled, teaser.delaySeconds, teaser.scrollPercent]);

  // The teaser leaves by itself after TEASER.visibleSeconds (fades out first).
  useEffect(() => {
    if (!showTeaser) {
      return undefined;
    }

    let removeTimer;
    const timer = window.setTimeout(() => {
      setTeaserLeaving(true);
      removeTimer = window.setTimeout(() => {
        setShowTeaser(false);
        setTeaserDismissed(true);
      }, 320);
    }, (teaser.visibleSeconds ?? TEASER.visibleSeconds) * 1000);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(removeTimer);
    };
  }, [showTeaser, teaser.visibleSeconds]);

  const dismissTeaser = useCallback((event) => {
    event.stopPropagation();
    setShowTeaser(false);
    setTeaserDismissed(true);
  }, []);

  const handleTeaserClick = useCallback(() => {
    visitorTouchedChatRef.current = true;
    trackEvent("chat_open", { trigger: "teaser_button" });
    setShowTeaser(false);
    setTeaserDismissed(true);
    setWidgetState(WIDGET_STATE.CHAT);
  }, []);

  /*
   * Opens the chat by itself, once, AUTO_OPEN.delaySeconds after the page
   * loads, or on a first visit after the cookie answer (never while the
   * cookie bar is unanswered). Skipped when the visitor has already opened or
   * closed it, while the loader is up, when another dialog or the menu is
   * open, and while they are typing in a field. Focus does not move.
   */
  useEffect(() => {
    let timer;

    const open = () => {
      const root = document.documentElement;
      const active = document.activeElement;
      const typing =
        active instanceof HTMLElement &&
        (active.matches("input, textarea, select") || active.isContentEditable);

      if (root.classList.contains("eh-loading")) {
        timer = window.setTimeout(open, 1000);
        return;
      }

      if (
        visitorTouchedChatRef.current ||
        typing ||
        document.querySelector("dialog[open], [aria-modal='true'], .mobile-menu.is-open")
      ) {
        return;
      }

      setShowTeaser(false);
      trackEvent("chat_open", { trigger: "auto_open" });
      setWidgetState((currentState) =>
        currentState === WIDGET_STATE.CLOSED ? WIDGET_STATE.CHAT : currentState,
      );
    };

    const start = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(open, AUTO_OPEN.delaySeconds * 1000);
    };

    if (readConsent()) {
      start();
    } else {
      window.addEventListener(CONSENT_EVENT, start, { once: true });
    }

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CONSENT_EVENT, start);
    };
  }, []);

  /*
   * At the phone step, the phone library (already being loaded by
   * PhoneField) also gives the calling code of a non-pinned country.
   */
  const [, setPhoneLibraryReady] = useState(false);

  useEffect(() => {
    if (chatStep !== CHAT_STEP.PHONE || phoneLibrary) return undefined;
    let cancelled = false;
    import("react-phone-number-input/max")
      .then((module) => {
        phoneLibrary = module;
        if (!cancelled) setPhoneLibraryReady(true);
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [chatStep]);

  /*
   * The visitor's country (Cloudflare's CF-IPCountry, via a same-origin
   * route), asked once the chat first opens so it is ready by the phone
   * step. If it fails or is slow, the phone step uses the device time zone
   * and language instead (see detectPhoneCountry).
   */
  useEffect(() => {
    if (!isOpen || countryRequestedRef.current) {
      return undefined;
    }

    countryRequestedRef.current = true;

    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 2500);

    fetch("/api/visitor-country", { cache: "no-store", signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => setIpCountry(data?.country ?? null))
      .catch(() => {})
      .finally(() => window.clearTimeout(timer));

    return undefined;
  }, [isOpen]);

  useLayoutEffect(() => {
    const previousWidgetState = previousWidgetStateRef.current;

    previousWidgetStateRef.current = widgetState;

    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }

    if (widgetState === WIDGET_STATE.CHAT && showComposer) {
      window.requestAnimationFrame(() => {
        messageInputRef.current?.focus();
      });

      return;
    }

    /*
     * Returning focus to the toggle is only correct when the widget
     * has just been closed.
     *
     * This effect also runs on chatStep and showComposer changes, and
     * those settle shortly after mount while the widget has never
     * been opened. Focusing unconditionally left the toggle in
     * :focus-visible from first paint, so it sat there showing its
     * hover artwork instead of its resting one.
     */
    if (
      widgetState === WIDGET_STATE.CLOSED &&
      previousWidgetState !== WIDGET_STATE.CLOSED
    ) {
      toggleButtonRef.current?.focus();
    }
  }, [widgetState, chatStep, showComposer]);

  useEffect(() => {
    if (widgetState !== WIDGET_STATE.CHAT) {
      return;
    }

    const messageList = messageListRef.current;

    if (!messageList) {
      return;
    }

    window.requestAnimationFrame(() => {
      messageList.scrollTo({
        top: messageList.scrollHeight,
        behavior: "smooth",
      });
    });
  }, [messages, chatStep, widgetState]);

  useGSAP(
    () => {
      const chat = chatRef.current;

      if (!chat) {
        return undefined;
      }

      const reduceMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;

      const showChat = widgetState === WIDGET_STATE.CHAT;

      gsap.killTweensOf(chat);

      if (reduceMotion) {
        gsap.set(chat, {
          display: showChat ? "flex" : "none",
          autoAlpha: showChat ? 1 : 0,
          y: 0,
          scale: 1,
        });

        return undefined;
      }

      const timeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      if (showChat) {
        gsap.set(chat, {
          display: "flex",
        });

        timeline.fromTo(
          chat,
          {
            autoAlpha: 0,
            y: 24,
            scale: 0.96,
          },
          {
            autoAlpha: 1,
            y: 0,
            scale: 1,
            duration: 0.42,
          },
        );

        return () => timeline.kill();
      }

      timeline
        .to(chat, {
          autoAlpha: 0,
          y: 16,
          scale: 0.96,
          duration: 0.3,
          ease: "power2.in",
        })
        .set(chat, {
          display: "none",
        });

      return () => timeline.kill();
    },
    {
      dependencies: [widgetState],
    },
  );

  /*
   * Hold the toggle artwork at its rest scale from first paint.
   *
   * .toggleVisual is laid out at 110% of the button and scaled back
   * down here, so hover grows it by removing a down-scale rather than
   * stretching past 1. The SVG is therefore rasterised once at its
   * largest on-screen size and stays sharp through the growth.
   */
  useGSAP(() => {
    const visual = toggleVisualRef.current;

    if (!visual) {
      return;
    }

    gsap.set(visual, {
      scale: TOGGLE_REST_SCALE,
    });
  }, []);

  const handleToggleMouseEnter = useCallback(() => {
    const button = toggleButtonRef.current;
    const visual = toggleVisualRef.current;

    if (!button || !visual) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      return;
    }

    gsap.to(button, {
      y: -4,
      duration: 0.35,
      ease: "power3.out",
      overwrite: true,
    });

    gsap.to(visual, {
      y: -2,
      scale: TOGGLE_HOVER_SCALE,
      duration: 0.35,
      ease: "power3.out",
      overwrite: true,
    });
  }, []);

  const handleToggleMouseLeave = useCallback(() => {
    const button = toggleButtonRef.current;
    const visual = toggleVisualRef.current;

    if (!button || !visual) {
      return;
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    if (reduceMotion) {
      return;
    }

    gsap.to(button, {
      y: 0,
      scale: 1,
      duration: 0.4,
      ease: "power3.out",
      overwrite: true,
    });

    gsap.to(visual, {
      y: 0,
      scale: TOGGLE_REST_SCALE,
      duration: 0.4,
      ease: "power3.out",
      overwrite: true,
    });
  }, []);

  const handleRoleSelection = useCallback(
    (role) => {
      setLeadData((currentData) => ({
        ...currentData,
        role: role.id,
      }));

      appendMessage({ type: "visitor", text: role.label[language] });

      appendMessage({
        text:
          role.id === "broker"
            ? fillProject(strings.stageQuestionBroker)
            : strings.stageQuestion,
      });

      setChatStep(CHAT_STEP.SEARCH_STAGE);
    },
    [appendMessage, language, strings, fillProject],
  );

  const handleSearchStageSelection = useCallback(
    (stage) => {
      setLeadData((currentData) => ({
        ...currentData,
        searchStage: stage.id,
      }));

      const isBroker = leadData.role === "broker";

      appendMessage({
        type: "visitor",
        text: isBroker ? stage.brokerLabel[language] : stage.label[language],
      });

      appendMessage({
        text: isBroker
          ? strings.bedroomsQuestionBroker
          : strings.bedroomsQuestion,
      });

      setChatStep(CHAT_STEP.BEDROOMS);
    },
    [appendMessage, language, leadData.role, strings],
  );

  const handleUnitTypeSelection = useCallback(
    (unitType) => {
      setLeadData((currentData) => ({
        ...currentData,
        unitType: unitType.id,
      }));

      appendMessage({ type: "visitor", text: unitType.label[language] });

      appendMessage({
        text:
          leadData.role === "broker"
            ? strings.budgetQuestionBroker
            : strings.budgetQuestion,
      });

      setChatStep(CHAT_STEP.BUDGET);
    },
    [appendMessage, language, leadData.role, strings],
  );

  const handleBudgetSelection = useCallback(
    (budget) => {
      setLeadData((currentData) => ({
        ...currentData,
        budgetBracket: budget.id,
      }));

      appendMessage({ type: "visitor", text: budget.label[language] });

      if (leadData.role === "broker") {
        appendMessage({ text: strings.companyQuestion });
        setChatStep(CHAT_STEP.COMPANY);
        return;
      }

      appendMessage({ text: strings.nameQuestion });
      setChatStep(CHAT_STEP.FIRST_NAME);
    },
    [appendMessage, language, leadData.role, strings],
  );

  const handleTextInputChange = useCallback((event) => {
    setInputValue(event.target.value);
    setFieldError("");
  }, []);

  const handlePhoneValueChange = useCallback((value) => {
    setLeadData((currentData) => ({
      ...currentData,
      phone: value ?? "",
    }));
    setFieldError("");
  }, []);

  const handlePinnedCountrySelect = useCallback((countryCode) => {
    setPhoneCountry(countryCode);
    setLeadData((currentData) => ({
      ...currentData,
      phone: `+${PINNED_PHONE_CALLING_CODES[countryCode]}`,
    }));
    setFieldError("");
  }, []);

  const continueWithPhone = useCallback(async () => {
    /*
     * The same libphonenumber mobile check the Contact forms use. The old
     * "+ and 7 to 15 digits" pattern let through numbers no carrier
     * could route.
     */
    if (!leadData.phone || !(await checkMobileNumber(leadData.phone))) {
      setFieldError(strings.phoneError);
      return;
    }

    /*
     * There is no tick box: the "By continuing, you agree to be contacted"
     * line is shown above this button, so pressing Continue is the
     * agreement. The lead route refuses a chat lead unless consent is true,
     * so it is recorded here, at the moment of agreement.
     */
    setLeadData((currentData) => ({ ...currentData, consent: true }));

    appendMessage({ type: "visitor", text: leadData.phone });
    setFieldError("");

    appendMessage({ text: strings.emailQuestion });
    setChatStep(CHAT_STEP.EMAIL);
  }, [appendMessage, leadData.phone, strings]);

  // Synchronous lock: the mobile check below is async, so a double tap on
  // Continue could otherwise append the number to the chat twice.
  const phoneContinueLockRef = useRef(false);

  const handlePhoneContinue = useCallback(async () => {
    if (phoneContinueLockRef.current) {
      return;
    }
    phoneContinueLockRef.current = true;
    try {
      await continueWithPhone();
    } finally {
      phoneContinueLockRef.current = false;
    }
  }, [continueWithPhone]);

  const submitLead = useCallback(
    async (lead) => {
      setSubmissionError("");
      setFieldError("");

      const validationResult = validateEdenLead(lead);

      if (!validationResult.success) {
        const firstError =
          Object.values(validationResult.errors)[0] ?? strings.errorFallback;

        setSubmissionError(firstError);
        setChatStep(CHAT_STEP.ERROR);
        return;
      }

      setChatStep(CHAT_STEP.SUBMITTING);

      try {
        const response = await fetch("/api/eden-lead", {
          method: "POST",
          signal: AbortSignal.timeout?.(20000),
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            project: lead.project,
            source: lead.source,
            language,
            intent: lead.role,
            search_stage: lead.searchStage,
            unit_type: lead.unitType,
            budget_bracket: lead.budgetBracket,
            company: lead.company,
            first_name: lead.firstName,
            last_name: lead.lastName,
            phone: lead.phone,
            email: lead.email,
            consent: lead.consent,
            submissionId: lead.submissionId,
            // Marks the lead as a chat enquiry for the panel, Zapier and the CRM
            form_source: "chat",
            // UTM, click-ID and landing-page fields, so a chat lead keeps its campaign
            ...trackingFields(captureCampaignTracking()),
            pageUrl: window.location.href,
            submittedAt: new Date().toISOString(),
          }),
        });

        let result;

        try {
          result = await response.json();
        } catch {
          result = null;
        }

        if (!response.ok || !result?.success) {
          throw new ServerMessageError(
            result?.message ?? strings.errorFallback,
          );
        }

        // The server always returns one; this only covers a response
        // without it, and must still be unique.
        const returnedReference =
          result.reference ??
          `EHP-${Date.now().toString(36).toUpperCase()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;

        setReference(returnedReference);
        // Counts the chat enquiry as a conversion (Google Ads, GA4)
        trackEvent("contact_submit", { form_source: "chat" });

        const variant = getCloseVariant(
          lead.searchStage,
          isWithinBusinessHours(BUSINESS_HOURS),
        );

        setCloseVariant(variant);
        setSlotState("idle");
        setSlotReferenceTime(Date.now());

        appendMessage({
          text: fillTemplate(strings.thanksLine, {
            first_name: lead.firstName,
          }),
        });

        setChatStep(CHAT_STEP.CLOSE);
      } catch (error) {
        console.error("Eden House chatbot submission error:", error);

        /*
         * Only a message the server wrote (see ServerMessageError) is shown;
         * a network failure's own text ("Failed to fetch", "Load failed",
         * always in English) is replaced by the visitor's language's
         * fallback.
         */
        setSubmissionError(
          error instanceof ServerMessageError
            ? error.message
            : strings.errorFallback,
        );

        setChatStep(CHAT_STEP.ERROR);
      }
    },
    [appendMessage, language, strings],
  );

  const handleTextAnswer = useCallback(
    (event) => {
      event.preventDefault();

      if (!currentInput) {
        return;
      }

      const trimmedValue = inputValue.trim();

      if (chatStep === CHAT_STEP.EMAIL) {
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedValue)) {
          setFieldError(strings.emailError);
          return;
        }
      } else if (chatStep === CHAT_STEP.COMPANY) {
        if (trimmedValue.length < 2) {
          setFieldError(strings.companyError);
          return;
        }
      } else if (
        chatStep === CHAT_STEP.FIRST_NAME ||
        chatStep === CHAT_STEP.LAST_NAME
      ) {
        // Two characters and at least one letter, in any script.
        if (trimmedValue.length < 2 || !/\p{L}/u.test(trimmedValue)) {
          setFieldError(strings.nameError);
          return;
        }
      }

      appendMessage({ type: "visitor", text: trimmedValue });
      setInputValue("");
      setFieldError("");

      if (chatStep === CHAT_STEP.COMPANY) {
        setLeadData((currentData) => ({
          ...currentData,
          company: trimmedValue,
        }));

        appendMessage({ text: strings.nameQuestion });
        setChatStep(CHAT_STEP.FIRST_NAME);
        return;
      }

      if (chatStep === CHAT_STEP.FIRST_NAME) {
        setLeadData((currentData) => ({
          ...currentData,
          firstName: trimmedValue,
        }));

        appendMessage({ text: strings.lastNameQuestion });
        setChatStep(CHAT_STEP.LAST_NAME);
        return;
      }

      if (chatStep === CHAT_STEP.LAST_NAME) {
        setLeadData((currentData) => ({
          ...currentData,
          lastName: trimmedValue,
        }));

        appendMessage({ text: strings.phoneQuestion });
        setChatStep(CHAT_STEP.PHONE);
        return;
      }

      if (chatStep === CHAT_STEP.EMAIL) {
        // One id per completed set of details: "Try Again" resends the same
        // lead with the same id, so the panel stores it once.
        const finalLead = { ...leadData, email: trimmedValue, submissionId: newSubmissionId("ehp-chat") };
        setLeadData(finalLead);
        submitLead(finalLead);
      }
    },
    [
      appendMessage,
      chatStep,
      currentInput,
      inputValue,
      leadData,
      strings,
      submitLead,
    ],
  );

  const handleEditDetails = useCallback(() => {
    setLeadData((currentData) => ({
      ...currentData,
      company: "",
      firstName: "",
      lastName: "",
      phone: "",
      email: "",
      consent: false,
    }));

    setInputValue("");
    setFieldError("");
    setSubmissionError("");

    if (leadData.role === "broker") {
      appendMessage({ text: strings.companyQuestion });
      setChatStep(CHAT_STEP.COMPANY);
    } else {
      appendMessage({ text: strings.nameQuestion });
      setChatStep(CHAT_STEP.FIRST_NAME);
    }
  }, [appendMessage, leadData.role, strings]);

  const handleRetrySubmit = useCallback(() => {
    submitLead(leadData);
  }, [leadData, submitLead]);

  // One submission id per enquiry and slot, reused if the visitor retries it.
  const slotSubmissionIdsRef = useRef({});

  const handleSlotSelection = useCallback(
    async (slotLabel) => {
      setSlotState("submitting");
      setFieldError("");

      const slotKey = `${reference}|${slotLabel}`;
      slotSubmissionIdsRef.current[slotKey] ??= newSubmissionId("ehp-slot");

      try {
        const response = await fetch("/api/eden-lead-slot", {
          method: "POST",
          signal: AbortSignal.timeout?.(20000),
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            reference,
            project: leadData.project,
            slotLabel,
            firstName: leadData.firstName,
            lastName: leadData.lastName,
            phone: leadData.phone,
            email: leadData.email,
            language,
            submissionId: slotSubmissionIdsRef.current[slotKey],
          }),
        });

        const result = await response.json().catch(() => null);

        if (!response.ok || !result?.success) {
          throw new ServerMessageError(
            result?.message ?? strings.errorFallback,
          );
        }

        setConfirmedSlotLabel(slotLabel);
        setSlotState("confirmed");
      } catch (error) {
        console.error("Eden House chatbot slot booking error:", error);

        setFieldError(
          error instanceof ServerMessageError
            ? error.message
            : strings.errorFallback,
        );
        setSlotState("idle");
      }
    },
    [
      language,
      leadData.email,
      leadData.firstName,
      leadData.lastName,
      leadData.phone,
      leadData.project,
      reference,
      strings,
    ],
  );

  // The panel's number first, then the build's environment, then chatFlow.js.
  const whatsappNumber =
    whatsappNumberProp || process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || DEFAULT_WHATSAPP_NUMBER;
  const callNumber = callNumberProp || process.env.NEXT_PUBLIC_CALL_NUMBER || DEFAULT_CALL_NUMBER;

  const closeWhatsappUrl = useMemo(() => {
    if (!whatsappNumber || !closeVariant) {
      return "";
    }

    const isBroker = leadData.role === "broker";
    const templateKey =
      closeVariant === "nurture"
        ? isBroker
          ? "nurture_broker"
          : "nurture"
        : isBroker
          ? "hot_broker"
          : "hot";

    return createWhatsAppLink({
      number: whatsappNumber,
      templateKey,
      language,
      lead: {
        firstName: leadData.firstName,
        unitTypeLabel: selectedUnitTypeLabel,
        company: leadData.company,
      },
      projectName,
      template: copy?.[language]?.templates?.[templateKey],
    });
  }, [
    closeVariant,
    language,
    leadData.company,
    leadData.firstName,
    leadData.role,
    selectedUnitTypeLabel,
    whatsappNumber,
    projectName,
    copy,
  ]);

  const callUrl = callNumber ? `tel:${callNumber}` : "";

  const renderChoiceButtons = (items, handler, labelKey = "label") => (
    <div className={styles.choiceGrid}>
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          className={styles.choiceButton}
          onClick={() => handler(item)}
        >
          {
            (leadData.role === "broker" && item.brokerLabel
              ? item.brokerLabel
              : item[labelKey])[language]
          }
        </button>
      ))}
    </div>
  );

  const defaultPhoneCountry = detectPhoneCountry(ipCountry, DEFAULT_PHONE_COUNTRY);
  const selectedCallingCode = callingCodeFor(phoneCountry ?? defaultPhoneCountry);

  const renderPhoneStep = () => (
    <div className={styles.phoneCard}>
      <div className={styles.pinnedCountries}>
        {PINNED_PHONE_COUNTRIES.map((countryCode) => (
          <button
            key={countryCode}
            type="button"
            className={styles.pinnedCountryChip}
            onClick={() => handlePinnedCountrySelect(countryCode)}
          >
            {countryCode}
          </button>
        ))}
      </div>

      {/* dir="ltr" in both languages: digits and cursor run left to right. */}
      <PhoneField
        className={styles.phoneInput}
        dir="ltr"
        containerComponentProps={{ dir: "ltr" }}
        international
        defaultCountry={defaultPhoneCountry}
        placeholder={strings.phonePlaceholder}
        aria-label={strings.phonePlaceholder}
        value={leadData.phone}
        onChange={handlePhoneValueChange}
        onCountryChange={(country) => setPhoneCountry(country ?? null)}
        /* Cursor to the end on focus or tap; digits typed before the "+code"
           keep the selected country (PhoneTextInput, phone-keep-code.js). */
        inputComponent={PhoneTextInput}
        numberInputProps={{ "data-calling-code": selectedCallingCode }}
      />

      <p className={styles.consentText}>{strings.consentText}</p>

      <button
        type="button"
        className={styles.continueButton}
        onClick={handlePhoneContinue}
      >
        {strings.continueCta}
      </button>
    </div>
  );

  const renderSmartClose = () => {
    const isBroker = leadData.role === "broker";

    return (
      <div
        className={`${styles.statusCard} ${styles.successCard}`}
        role="status"
        aria-live="polite"
      >
        <span className={styles.successIcon} aria-hidden="true">
          ✓
        </span>

        {closeVariant === "talk_now" ? (
          <>
            <p className={styles.statusText}>
              {isBroker ? strings.talkNowTextBroker : strings.talkNowText}
            </p>

            <div className={styles.closeActions}>
              {(
                BUTTON_ORDER_BY_STAGE[leadData.searchStage] ?? [
                  "call",
                  "whatsapp",
                ]
              )
                // No WhatsApp number yet: no WhatsApp button (not a dead one)
                .filter((action) => action !== "whatsapp" || closeWhatsappUrl)
                .map((action) =>
                action === "call" ? (
                  <a
                    key="call"
                    href={callUrl || undefined}
                    aria-disabled={!callUrl}
                    className={styles.primaryButton}
                    onClick={() => trackEvent("call_click", { location: "chat_widget_talk_now" })}
                  >
                    {strings.callButtonLabel}
                  </a>
                ) : (
                  <a
                    key="whatsapp"
                    href={closeWhatsappUrl || undefined}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!closeWhatsappUrl}
                    className={styles.whatsappButton}
                    onClick={() => trackEvent("whatsapp_click", { location: "chat_widget_talk_now" })}
                  >
                    {strings.whatsappButtonLabel}
                  </a>
                ),
              )}
            </div>

            {!callUrl ? (
              <p className={styles.whatsappUnavailable}>
                {strings.callUnavailable}
              </p>
            ) : null}
          </>
        ) : null}

        {closeVariant === "schedule" ? (
          <>
            <p className={styles.statusText}>{strings.scheduleText}</p>

            {slotState === "confirmed" ? (
              <p className={styles.statusText}>
                {fillTemplate(strings.slotConfirmText, {
                  slot_label: confirmedSlotLabel,
                })}
              </p>
            ) : (
              <div className={styles.choiceGrid}>
                {SLOT_WINDOWS.map((window) => {
                  const slotLabel = formatSlotWindowLabel(
                    window,
                    language,
                    strings,
                    new Date(slotReferenceTime),
                  );

                  return (
                    <button
                      key={window.id}
                      type="button"
                      className={styles.choiceButton}
                      disabled={slotState === "submitting"}
                      onClick={() => handleSlotSelection(slotLabel)}
                    >
                      {slotLabel}
                    </button>
                  );
                })}

                <button
                  type="button"
                  className={styles.choiceButton}
                  disabled={slotState === "submitting"}
                  onClick={() => handleSlotSelection(strings.slotAnytimeLabel)}
                >
                  {strings.slotAnytimeLabel}
                </button>
              </div>
            )}

            {closeWhatsappUrl ? (
              <a
                href={closeWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappButton}
                onClick={() => trackEvent("whatsapp_click", { location: "chat_widget_schedule" })}
              >
                {strings.scheduleWhatsappLabel}
              </a>
            ) : null}
          </>
        ) : null}

        {closeVariant === "nurture" ? (
          <>
            <p className={styles.statusText}>
              {isBroker
                ? strings.nurtureTextBroker
                : fillProject(strings.nurtureText)}
            </p>

            {closeWhatsappUrl ? (
              <a
                href={closeWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappButton}
                onClick={() => trackEvent("whatsapp_click", { location: "chat_widget_nurture" })}
              >
                {isBroker
                  ? strings.nurtureWhatsappLabelBroker
                  : strings.nurtureWhatsappLabel}
              </a>
            ) : null}
          </>
        ) : null}

        {/* No "WhatsApp is not configured" note: without a number the WhatsApp buttons are simply not shown */}

        <p className={styles.referenceText}>
          {strings.referenceLabel} <strong>{reference}</strong>
        </p>

        {isBroker ? (
          <div className={styles.brokerLinks}>
            {brokerLinks.map((link) => (
              <a
                key={link.url}
                href={link.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                {link.label[language]}
              </a>
            ))}
          </div>
        ) : null}

        <button
          type="button"
          className={styles.restartButton}
          onClick={restartChat}
        >
          {strings.startNewEnquiry}
        </button>
      </div>
    );
  };

  const renderCurrentStep = () => {
    switch (chatStep) {
      case CHAT_STEP.ROLE:
        return renderChoiceButtons(roles, handleRoleSelection);

      case CHAT_STEP.SEARCH_STAGE:
        return renderChoiceButtons(searchStages, handleSearchStageSelection);

      case CHAT_STEP.BEDROOMS:
        return renderChoiceButtons(unitTypes, handleUnitTypeSelection);

      case CHAT_STEP.BUDGET:
        return renderChoiceButtons(budgetBrackets, handleBudgetSelection);

      case CHAT_STEP.PHONE:
        return renderPhoneStep();

      case CHAT_STEP.SUBMITTING:
        return (
          <div className={styles.statusCard} role="status" aria-live="polite">
            <span className={styles.loadingSpinner} aria-hidden="true" />

            <p>{strings.submittingText}</p>
          </div>
        );

      case CHAT_STEP.CLOSE:
        return renderSmartClose();

      case CHAT_STEP.ERROR:
        return (
          <div
            className={`${styles.statusCard} ${styles.errorCard}`}
            role="alert"
          >
            <p className={styles.statusTitle}>{strings.errorTitle}</p>

            <p className={styles.statusText}>
              {submissionError || strings.errorFallback}
            </p>

            <div className={styles.errorActions}>
              <button
                type="button"
                className={styles.primaryButton}
                onClick={handleRetrySubmit}
              >
                {strings.tryAgain}
              </button>

              <button
                type="button"
                className={styles.secondaryButton}
                onClick={handleEditDetails}
              >
                {strings.editDetails}
              </button>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className={styles.widget}>
      <div
        ref={chatRef}
        className={styles.chatPanel}
        dir={isRtl ? "rtl" : "ltr"}
        role="dialog"
        aria-modal="false"
        aria-label="Eden House The Park enquiry assistant"
        aria-hidden={widgetState !== WIDGET_STATE.CHAT}
        inert={widgetState !== WIDGET_STATE.CHAT}
      >
        <div className={styles.chatHeader}>
          <div className={styles.chatHeaderInfo}>
            <span className={styles.avatarWrapper}>
              <Image
                src={agentPhotoSquare}
                alt={strings.agentName}
                fill
                sizes="40px"
                className={styles.avatarImage}
              />
            </span>

            <span className={styles.headerText}>
              <span className={styles.agentName}>{projectName}</span>

              {headerSubtitle[language]?.trim() ? (
                <span className={styles.agentStatus}>
                  {headerSubtitle[language]}
                </span>
              ) : null}

              {isOnline ? (
                <span className={styles.headerOnlineStatus}>
                  <span className={styles.onlineDot} aria-hidden="true" />
                  {strings.onlineBadge}
                </span>
              ) : null}
            </span>
          </div>

          <div className={styles.headerActions}>
            <button
              type="button"
              className={styles.langToggle}
              onClick={toggleLanguage}
              aria-label={
                language === "en" ? "Switch to Arabic" : "Switch to English"
              }
            >
              {/*
               * Google Translate-style icon (two overlapping chips, "A" and
               * "ع"), drawn in CSS so the button holds no visible text that
               * its name ("Switch to Arabic") would have to repeat (WCAG 2.5.3).
               */}
              <span className={styles.langIcon} aria-hidden="true" />
            </button>

            <button
              type="button"
              className={styles.closeButton}
              onClick={closeWidget}
              aria-label={strings.closeChatAria}
              tabIndex={widgetState === WIDGET_STATE.CHAT ? 0 : -1}
            >
              <svg
                viewBox="0 0 24 24"
                width="16"
                height="16"
                aria-hidden="true"
              >
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        {showProgressDots ? (
          <div
            className={styles.progressDots}
            role="progressbar"
            aria-label={strings.progressLabel}
            aria-valuenow={progressIndex + 1}
            aria-valuemin={1}
            aria-valuemax={progressSteps.length}
          >
            {progressSteps.map((step, index) => (
              <span
                key={step}
                className={
                  index <= progressIndex
                    ? styles.progressDotFilled
                    : styles.progressDot
                }
              />
            ))}
          </div>
        ) : null}

        <div
          ref={messageListRef}
          className={styles.messageList}
          aria-live="polite"
        >
          {messages.map((message) => (
            <ChatMessage
              key={message.id}
              type={message.type}
              meta={message.meta}
            >
              {message.text}
            </ChatMessage>
          ))}

          {renderCurrentStep()}

          {fieldError ? (
            <p className={styles.fieldError} role="alert">
              {fieldError}
            </p>
          ) : null}
        </div>

        {showComposer && currentInput ? (
          <form className={styles.composer} onSubmit={handleTextAnswer} noValidate>
            <input
              ref={messageInputRef}
              type={currentInput.type}
              name={currentInput.name}
              value={inputValue}
              placeholder={currentInput.placeholder}
              className={styles.composerInput}
              aria-label={currentInput.ariaLabel}
              aria-invalid={Boolean(fieldError)}
              autoComplete={currentInput.autoComplete}
              inputMode={currentInput.inputMode}
              /*
               * The server's limits (leadRequest.js): 254 for an email,
               * 100 for a name. 120 everywhere let a 101-120 character
               * name through to be refused there.
               */
              maxLength={
                chatStep === CHAT_STEP.EMAIL
                  ? EMAIL_MAX_LENGTH
                  : NAME_MAX_LENGTH
              }
              onChange={handleTextInputChange}
              tabIndex={widgetState === WIDGET_STATE.CHAT ? 0 : -1}
            />

            <button
              type="submit"
              className={styles.continueButton}
              tabIndex={widgetState === WIDGET_STATE.CHAT ? 0 : -1}
            >
              {strings.continueCta}
            </button>
          </form>
        ) : null}
      </div>

      {showTeaser && !isOpen ? (
        <div
          className={styles.teaserBubble}
          dir={isRtl ? "rtl" : "ltr"}
          data-leaving={teaserLeaving || undefined}
        >
          <button
            type="button"
            className={styles.teaserDismiss}
            aria-label={strings.closeChatAria}
            onClick={dismissTeaser}
          >
            ×
          </button>

          <button
            type="button"
            className={styles.teaserText}
            onClick={handleTeaserClick}
          >
            {fillProject(strings.teaserText)}
          </button>
        </div>
      ) : null}

      <button
        ref={toggleButtonRef}
        type="button"
        className={styles.toggleButton}
        data-open={isOpen ? "true" : "false"}
        onClick={handleToggleClick}
        onMouseEnter={handleToggleMouseEnter}
        onMouseLeave={handleToggleMouseLeave}
        // Closed, its name is its hover label ("Talk to Us"), the words a
        // voice-control user sees and says (WCAG 2.5.3)
        aria-label={isOpen ? strings.minimiseChatAria : strings.toggleHoverLabel || strings.openChatAria}
        aria-expanded={isOpen}
      >
        {/* Shown only on hover while closed; left out while open so the
            button's name ("Minimise chat") matches its content (WCAG 2.5.3) */}
        {!isOpen && (
          <span className={styles.toggleLabel} aria-hidden="true">
            {strings.toggleHoverLabel}
          </span>
        )}

        <span
          ref={toggleVisualRef}
          className={styles.toggleVisual}
          aria-hidden="true"
        >
          <span className={styles.lightIcon} />
          <span className={styles.darkIcon} />
          <span className={styles.closeIcon} />
        </span>
      </button>
    </div>
  );
}
