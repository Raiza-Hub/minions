"use client";

import { CheckIcon } from "lucide-react";
import React from "react";
import { cn } from "@/lib/utils";
import { type Button, buttonVariants } from "@/components/ui/button";

export type QuestionnaireItemStatus = "unanswered" | "answered" | "skipped";

export type QuestionnaireShortcutMode = "letters" | "numbers";

export interface QuestionnaireChoiceDefinition {
  disabled?: boolean;
  value: string;
}

export interface QuestionnaireItemDefinition {
  choices?: readonly QuestionnaireChoiceDefinition[];
  disabled?: boolean;
  name: string;
  required?: boolean;
}

export type QuestionnaireInputType =
  | "date"
  | "datetime-local"
  | "email"
  | "month"
  | "number"
  | "password"
  | "search"
  | "tel"
  | "text"
  | "time"
  | "url"
  | "week";

export interface QuestionnaireProgressState {
  current: number;
  first: boolean;
  last: boolean;
  total: number;
}

export interface QuestionnaireItemState {
  active: boolean;
  disabled: boolean;
  invalid: boolean;
  multiple: boolean;
  required: boolean;
  status: QuestionnaireItemStatus;
}

export interface QuestionnaireChoiceState {
  checked: boolean;
  disabled: boolean;
  invalid: boolean;
  shortcut: string | null;
  type: "checkbox" | "radio";
}

export interface QuestionnaireInputState {
  disabled: boolean;
  filled: boolean;
  invalid: boolean;
}

export interface QuestionnaireNavigationState {
  disabled: boolean;
  shortcut: "Enter" | null;
  status: QuestionnaireItemStatus | null;
  visible: boolean;
}

type Props = Record<string, unknown>;

// The form events as the installed React types name them (a submit is a `SubmitEvent` from React 19.2).
type FormSubmitEvent = Parameters<
  NonNullable<React.ComponentProps<"form">["onSubmit"]>
>[0];
type FormResetEvent = Parameters<
  NonNullable<React.ComponentProps<"form">["onReset"]>
>[0];

/** Another element to render a part as, or a function of the part's props and state. */
type RenderProp<State> =
  | React.ReactElement
  | ((props: Props, state: State) => React.ReactElement | null);

type StateMapping<State> = {
  [Key in keyof State]?: (value: State[Key]) => Props;
};

/** An answer the item holds: a choice's input, or a typed answer's. */
type AnswerControl =
  | {
      disabled: boolean;
      element: HTMLInputElement;
      id: string;
      ownDisabled: boolean;
      type: "choice";
      value: string;
    }
  | {
      disabled: boolean;
      element: HTMLInputElement;
      id: string;
      type: "input";
    };

/** What an item tells the questionnaire about itself. */
interface RegisteredItem {
  choices: { disabled: boolean; value: string }[];
  disabled: boolean;
  element: HTMLFieldSetElement;
  focus: () => void;
  focusInvalid: () => void;
  getAnswerByElement: (el: EventTarget) => AnswerControl | null;
  getAnswerByShortcut: (key: string) => AnswerControl | null;
  moveAnswerFocus: (
    target: EventTarget,
    direction: "next" | "previous"
  ) => boolean;
  name: string;
  required: boolean;
  reset: () => void;
  skip: () => void;
  status: QuestionnaireItemStatus;
  validate: () => boolean;
}

const TEXT_TYPES = ["email", "password", "search", "tel", "text", "url"];
const BUTTON_TYPES = ["button", "checkbox", "radio", "reset", "submit"];
const HANDLER = /^on[A-Z]/;
const UPPERCASE = /[A-Z]/g;

const hasText = (value: unknown) =>
  Array.isArray(value)
    ? value.some((part) => String(part).trim().length > 0)
    : value !== null && value !== undefined && String(value).trim().length > 0;

const shortcutKeys = (mode: QuestionnaireShortcutMode | null | undefined) => {
  if (mode === "letters") {
    return Array.from({ length: 26 }, (_, index) =>
      String.fromCharCode(65 + index)
    );
  }
  return mode === "numbers"
    ? Array.from({ length: 9 }, (_, index) => String(index + 1))
    : [];
};

const shortcutFor = (key: string, mode: QuestionnaireShortcutMode) => {
  const normal = mode === "letters" ? key.toUpperCase() : key;
  return shortcutKeys(mode).includes(normal) ? normal : null;
};

const keyShortcuts = (shortcut: string | null, enter: boolean) =>
  [shortcut, enter ? "Enter" : null].filter(Boolean).join(" ") || undefined;

const isAnswered = (control: AnswerControl) =>
  control.type === "choice"
    ? control.element.checked
    : control.element.hasAttribute("name") && hasText(control.element.value);

const isEmptyText = (control: AnswerControl | null) =>
  control?.type === "input" &&
  TEXT_TYPES.includes(control.element.type) &&
  !hasText(control.element.value);

const isEditable = (el: EventTarget | null) => {
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) {
    return true;
  }
  if (el instanceof HTMLInputElement) {
    return !BUTTON_TYPES.includes(el.type);
  }
  return el instanceof HTMLElement && el.isContentEditable;
};

const isRadio = (el: EventTarget | null) =>
  el instanceof HTMLInputElement && el.type === "radio";

/** A key pressed while an input method composes a word, which isn't the questionnaire's. */
const isComposing = (event: React.KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;

/** Ctrl or Cmd + Enter: next, or submit on the last item. */
const isAdvanceChord = (event: React.KeyboardEvent) =>
  event.key === "Enter" &&
  (event.metaKey || event.ctrlKey) &&
  !event.altKey &&
  !event.shiftKey;

const inPageOrder = (a: { element: Element }, b: { element: Element }) => {
  if (a.element === b.element) {
    return 0;
  }
  const position = a.element.compareDocumentPosition(b.element);
  // biome-ignore lint/suspicious/noBitwiseOperators: compareDocumentPosition answers in bits.
  if (position & Node.DOCUMENT_POSITION_FOLLOWING) {
    return -1;
  }
  // biome-ignore lint/suspicious/noBitwiseOperators: compareDocumentPosition answers in bits.
  return position & Node.DOCUMENT_POSITION_PRECEDING ? 1 : 0;
};

/**
 * The answer ArrowDown (`next`) or ArrowUp moves to from the one at `index`,
 * wrapping around; from the item itself (`index` -1), its chosen answer or
 * the first (or last) one.
 */
const answerAfter = (
  enabled: AnswerControl[],
  index: number,
  direction: "next" | "previous"
) => {
  if (index >= 0) {
    const step = direction === "next" ? 1 : -1;
    return enabled[(index + step + enabled.length) % enabled.length];
  }
  return (
    enabled.find(isAnswered) ??
    (direction === "next" ? enabled[0] : enabled.at(-1))
  );
};

/** An item's answers once `id` is checked (`on`) or cleared. */
const select = (ids: string[], id: string, on: boolean, multiple: boolean) => {
  if (!on) {
    return ids.filter((other) => other !== id);
  }
  if (!multiple) {
    return [id];
  }
  return ids.includes(id) ? ids : [...ids, id];
};

const statusOf = (
  skipped: boolean,
  answered: boolean
): QuestionnaireItemStatus => {
  if (skipped) {
    return "skipped";
  }
  return answered ? "answered" : "unanswered";
};

const assignRef = <T,>(ref: React.Ref<T> | undefined, node: T | null) => {
  if (typeof ref === "function") {
    ref(node);
  } else if (ref) {
    ref.current = node;
  }
};

const composeRefs = <T,>(...refs: (React.Ref<T> | undefined)[]) => {
  const list = refs.filter(Boolean);
  if (!list.length) {
    return;
  }
  return (node: T | null) => {
    for (const ref of list) {
      assignRef(ref, node);
    }
  };
};

/** A later handler runs first, then the earlier one unless it prevented the default. */
const chain =
  (later: (event: unknown) => void, earlier: (event: unknown) => void) =>
  (event: unknown) => {
    later(event);
    if (!(event as { defaultPrevented?: boolean })?.defaultPrevented) {
      earlier(event);
    }
  };

/** One prop over the layer below it: classes join, styles merge, refs compose, handlers chain, and the rest wins. */
const layerProp = (key: string, previous: unknown, value: unknown) => {
  if (previous === undefined) {
    return value;
  }
  if (key === "className") {
    return [previous, value].filter(Boolean).join(" ");
  }
  if (key === "style") {
    return { ...(previous as object), ...(value as object) };
  }
  if (key === "ref") {
    return composeRefs(
      previous as React.Ref<unknown>,
      value as React.Ref<unknown>
    );
  }
  if (
    HANDLER.test(key) &&
    typeof previous === "function" &&
    typeof value === "function"
  ) {
    return chain(
      value as (event: unknown) => void,
      previous as (event: unknown) => void
    );
  }
  return value;
};

/** Layers props, a later layer over an earlier one (`layerProp`); undefined values don't count. */
const mergeProps = (...layers: (Props | undefined)[]) => {
  const merged: Props = {};
  for (const layer of layers) {
    for (const [key, value] of Object.entries(layer ?? {})) {
      if (value !== undefined) {
        merged[key] = layerProp(key, merged[key], value);
      }
    }
  }
  return merged;
};

/** A part's state as data attributes: `data-status="answered"`, `data-active` while true. */
const stateAttributes = <State extends object>(
  state: State,
  mapping?: StateMapping<State>
) => {
  const attributes: Props = {};
  for (const key of Object.keys(state) as (keyof State & string)[]) {
    const value = state[key];
    const mapped = mapping?.[key]?.(value);
    if (mapped) {
      Object.assign(attributes, mapped);
      continue;
    }
    const name = `data-${key.replace(UPPERCASE, (letter) => `-${letter.toLowerCase()}`)}`;
    if (typeof value === "boolean") {
      attributes[name] = value ? "" : undefined;
    } else if (value !== null && value !== undefined) {
      attributes[name] = String(value);
    }
  }
  return attributes;
};

/** Renders a part: its own element, the `render` element with the props merged in, or the `render` function's. */
const renderPart = <State extends object>(
  tag: string,
  {
    mapping,
    props,
    render,
    state,
  }: {
    mapping?: StateMapping<State>;
    props: Props;
    render?: RenderProp<State>;
    state: State;
  }
) => {
  const merged = mergeProps(stateAttributes(state, mapping), props);
  if (!render) {
    return React.createElement(tag, merged);
  }
  if (typeof render === "function") {
    return render(merged, state);
  }
  if (!React.isValidElement(render)) {
    return null;
  }
  const own = render.props as Props;
  return React.cloneElement(render as React.ReactElement<Props>, {
    ...mergeProps(merged, own),
    ref: composeRefs(
      merged.ref as React.Ref<unknown>,
      own.ref as React.Ref<unknown>
    ),
  });
};

const CHECKED: StateMapping<QuestionnaireChoiceState> = {
  checked: (checked) => ({
    "data-checked": checked ? "" : undefined,
    "data-unchecked": checked ? undefined : "",
  }),
};

const FILLED: StateMapping<QuestionnaireInputState> = {
  filled: (filled) => ({
    "data-empty": filled ? undefined : "",
    "data-filled": filled ? "" : undefined,
  }),
};

const VISIBLE: StateMapping<QuestionnaireNavigationState> = {
  visible: (visible) => ({
    "data-hidden": visible ? undefined : "",
    "data-visible": visible ? "" : undefined,
  }),
};

const defineItems = (
  items: readonly QuestionnaireItemDefinition[] | undefined
) =>
  items === undefined
    ? null
    : {
        enabledItems: items.filter((item) => !item.disabled),
        itemByName: new Map(items.map((item) => [item.name, item])),
        items,
      };

type Definitions = NonNullable<ReturnType<typeof defineItems>>;

/** Where the questionnaire opens: `defaultItem` when it's enabled, else the first enabled item. */
const startingItem = (
  definitions: Definitions | null,
  defaultItem: string | undefined
) => {
  if (!definitions) {
    return defaultItem ?? null;
  }
  const named = defaultItem
    ? definitions.itemByName.get(defaultItem)
    : undefined;
  return named && !named.disabled
    ? named.name
    : (definitions.enabledItems[0]?.name ?? null);
};

/** Each enabled choice's key, in the order `items` lists them. */
const choiceShortcuts = (
  definition: QuestionnaireItemDefinition | undefined,
  mode: QuestionnaireShortcutMode | null
) => {
  const shortcuts = new Map<string, string>();
  if (!(definition && mode)) {
    return shortcuts;
  }
  const keys = shortcutKeys(mode);
  let index = 0;
  for (const choice of definition.choices ?? []) {
    if (choice.disabled) {
      continue;
    }
    const key = keys[index];
    if (!key) {
      break;
    }
    shortcuts.set(choice.value, key);
    index += 1;
  }
  return shortcuts;
};

// The bundler's `process.env.NODE_ENV`; unbundled in a browser there's no `process`, which counts as development.
declare const process: {
  readonly env: Readonly<Record<string, string | undefined>>;
};

const isDev = (() => {
  try {
    return process.env.NODE_ENV !== "production";
  } catch {
    return true;
  }
})();

const definitionProblems = (
  definitions: Definitions,
  defaultItem: string | undefined
) => {
  const problems: string[] = [];
  const names = new Set<string>();
  for (const item of definitions.items) {
    if (names.has(item.name)) {
      problems.push(`Item name "${item.name}" is defined more than once.`);
    }
    names.add(item.name);
    const values = new Set<string>();
    for (const choice of item.choices ?? []) {
      if (values.has(choice.value)) {
        problems.push(
          `Choice value "${choice.value}" is defined more than once in item "${item.name}".`
        );
      }
      values.add(choice.value);
    }
  }
  if (defaultItem) {
    const start = definitions.itemByName.get(defaultItem);
    if (!start || start.disabled) {
      problems.push(
        `defaultItem "${defaultItem}" does not identify an enabled item. The first enabled item will be used instead.`
      );
    }
  }
  return problems;
};

const choiceProblems = (
  definition: QuestionnaireItemDefinition,
  item: RegisteredItem
) => {
  const byValue = new Map(item.choices.map((choice) => [choice.value, choice]));
  return (definition.choices ?? []).flatMap((choice) => {
    const shown = byValue.get(choice.value);
    if (!shown) {
      return [
        `Choice "${choice.value}" is defined for item "${definition.name}" but has no rendered Questionnaire.Choice.`,
      ];
    }
    return shown.disabled === !!choice.disabled
      ? []
      : [
          `Choice "${choice.value}" in item "${definition.name}" has different disabled values in Root.items and Questionnaire.Choice.`,
        ];
  });
};

const shortcutProblems = (
  definition: QuestionnaireItemDefinition,
  item: RegisteredItem
) => {
  const defined = new Set(
    (definition.choices ?? []).map((choice) => choice.value)
  );
  const problems = item.choices
    .filter((choice) => !defined.has(choice.value))
    .map(
      (choice) =>
        `Rendered choice "${choice.value}" in item "${definition.name}" is missing from Root.items and will not receive a shortcut.`
    );
  const wanted = (definition.choices ?? [])
    .filter((choice) => !choice.disabled)
    .map((choice) => choice.value);
  const order = item.choices
    .filter((choice) => !choice.disabled)
    .map((choice) => choice.value);
  const reordered =
    wanted.length > 0 &&
    wanted.length === order.length &&
    wanted.every((value) => order.includes(value)) &&
    wanted.some((value, index) => value !== order[index]);
  if (reordered) {
    problems.push(
      `Choice order for item "${definition.name}" differs between Root.items and the rendered Questionnaire.Choice elements.`
    );
  }
  return problems;
};

const itemProblems = (
  definition: QuestionnaireItemDefinition,
  item: RegisteredItem | undefined,
  shortcuts: QuestionnaireShortcutMode | null
) => {
  if (!item) {
    return definition.disabled
      ? []
      : [
          `Item "${definition.name}" is defined but has no rendered Questionnaire.Item.`,
        ];
  }
  const problems: string[] = [];
  if (item.disabled !== !!definition.disabled) {
    problems.push(
      `Item "${definition.name}" has different disabled values in Root.items and Questionnaire.Item.`
    );
  }
  if (item.required !== !!definition.required) {
    problems.push(
      `Item "${definition.name}" has different required values in Root.items and Questionnaire.Item.`
    );
  }
  problems.push(...choiceProblems(definition, item));
  if (shortcuts) {
    problems.push(...shortcutProblems(definition, item));
  }
  return problems;
};

/** What `items` and the rendered parts disagree on, warned about in development. */
const mismatches = (
  definitions: Definitions,
  defaultItem: string | undefined,
  rendered: RegisteredItem[],
  shortcuts: QuestionnaireShortcutMode | null
) => {
  const byName = new Map(rendered.map((item) => [item.name, item]));
  return [
    ...definitionProblems(definitions, defaultItem),
    ...definitions.items.flatMap((definition) =>
      itemProblems(definition, byName.get(definition.name), shortcuts)
    ),
    ...rendered
      .filter(
        (item) => !(item.disabled || definitions.itemByName.has(item.name))
      )
      .map(
        (item) =>
          `Rendered item "${item.name}" is missing from Root.items and is excluded from the questionnaire collection.`
      ),
  ];
};

interface QuestionnaireContextValue extends QuestionnaireProgressState {
  activeItem: RegisteredItem | null;
  activeItemName: string | null;
  activeItemRequired: boolean | null;
  activeItemStatus: QuestionnaireItemStatus | null;
  /** Bumped as the form's elements move, so lists kept in page order sort again. */
  domVersion: number;
  goNext: () => void;
  goPrevious: () => void;
  itemDefinitionByName: Map<string, QuestionnaireItemDefinition> | null;
  nativeValidation: boolean;
  registerItem: (item: RegisteredItem) => () => void;
  shortcuts: QuestionnaireShortcutMode | null;
  updateRegisteredItem: () => void;
  skipCurrent: () => void;
}

interface ItemContextValue {
  active: boolean;
  disabled: boolean;
  hasInputAnswer: boolean;
  invalid: boolean;
  multiple: boolean;
  name: string;
  registerAnswerControl: (control: AnswerControl) => () => void;
  registerAnswerSelection: (id: string, on: boolean) => () => void;
  registerDescription: (id: string) => () => void;
  registerError: (id: string) => () => void;
  required: boolean;
  resetVersion: number;
  selectedAnswerIds: string[];
  setAnswerDefault: (id: string, on: boolean) => void;
  setAnswerSelectionFromInteraction: (id: string, on: boolean) => void;
  shortcutByAnswerId: Map<string, string>;
  shortcutByChoiceValue: Map<string, string> | null;
  shortcuts: QuestionnaireShortcutMode | null;
  status: QuestionnaireItemStatus;
  syncControlledAnswerSelection: (id: string, on: boolean) => void;
}

const QuestionnaireContext =
  React.createContext<QuestionnaireContextValue | null>(null);
const ItemContext = React.createContext<ItemContextValue | null>(null);

const useQuestionnaireContext = (part: string) => {
  const context = React.useContext(QuestionnaireContext);
  if (!context) {
    throw new Error(`${part} must be used within a Questionnaire.`);
  }
  return context;
};

const useItemContext = (part: string) => {
  const context = React.useContext(ItemContext);
  if (!context) {
    throw new Error(`${part} must be used within a QuestionnaireItem.`);
  }
  return context;
};

export interface QuestionnaireProps
  extends Omit<React.ComponentProps<"form">, "defaultValue" | "value"> {
  /** The item it opens on, when `item` isn't controlled. */
  defaultItem?: string;
  /** The current item's `name`, to control which question shows. */
  item?: string;
  /** The questions in order, with their `name`, `required`, `disabled` and choices. */
  items?: readonly QuestionnaireItemDefinition[];
  /**
   * Leaves the browser's own checks off, so a typed answer only has to be non-empty.
   *
   * @default true
   */
  noValidate?: boolean;
  /** Called with the next item's `name` when the questionnaire moves. */
  onItemChange?: (item: string) => void;
  /** The form's reset: prevent its default to keep the answers and the current item. */
  onReset?: React.ComponentProps<"form">["onReset"];
  /** The form's submit, called once every item is valid; until then it opens the first invalid item instead. */
  onSubmit?: React.ComponentProps<"form">["onSubmit"];
  /** Gives each choice a key: `letters` from A, `numbers` from 1. */
  shortcuts?: QuestionnaireShortcutMode;
}

/** The questionnaire's navigation, its items' registry and its keyboard. */
function useQuestionnaireRoot({
  defaultItem,
  item,
  items,
  noValidate,
  onItemChange,
  onReset,
  onSubmit,
  ref,
  shortcuts,
}: Pick<
  QuestionnaireProps,
  | "defaultItem"
  | "item"
  | "items"
  | "noValidate"
  | "onItemChange"
  | "onReset"
  | "onSubmit"
  | "ref"
  | "shortcuts"
>) {
  const definitions = React.useMemo(() => defineItems(items), [items]);
  const [registered, setRegistered] = React.useState<RegisteredItem[]>([]);
  const [uncontrolledItem, setUncontrolledItem] = React.useState(() =>
    startingItem(definitions, defaultItem)
  );
  const [form, setForm] = React.useState<HTMLFormElement | null>(null);
  const [domVersion, setDomVersion] = React.useState(0);
  const [registrationRevision, setRegistrationRevision] = React.useState(0);
  const pendingFocus = React.useRef<{
    name: string;
    target: "item" | "invalid";
  } | null>(null);
  const controlled = item !== undefined;
  const activeName = controlled ? item : uncontrolledItem;
  const previousName = React.useRef(activeName);
  const nativeValidation = noValidate === false;
  const shortcutMode = shortcuts ?? null;
  const warned = React.useRef(new Set<string>());

  React.useLayoutEffect(() => {
    if (!isDev) {
      return;
    }
    if (!(definitions && form)) {
      warned.current.clear();
      return;
    }
    let cancelled = false;
    queueMicrotask(() => {
      if (cancelled) {
        return;
      }
      const problems = new Set(
        mismatches(definitions, defaultItem, registered, shortcutMode)
      );
      for (const problem of problems) {
        if (!warned.current.has(problem)) {
          console.warn(`[Questionnaire] ${problem}`);
        }
      }
      warned.current = problems;
    });
    return () => {
      cancelled = true;
    };
  }, [definitions, defaultItem, registered, form, shortcutMode]);

  React.useLayoutEffect(() => {
    if (!form || typeof MutationObserver === "undefined") {
      return;
    }
    const observer = new MutationObserver(() => {
      setDomVersion((version) => version + 1);
    });
    observer.observe(form, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [form]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: domVersion sorts the items again when the page moves them.
  const enabledItems = React.useMemo(
    () => registered.filter((entry) => !entry.disabled).sort(inPageOrder),
    [domVersion, registered, registrationRevision]
  );
  const renderedByName = React.useMemo(
    () => new Map(enabledItems.map((entry) => [entry.name, entry])),
    [enabledItems]
  );
  const order: readonly { name: string }[] =
    definitions?.enabledItems ?? enabledItems;
  const index = order.findIndex((entry) => entry.name === activeName);
  const activeItem =
    index < 0 || !activeName ? null : (renderedByName.get(activeName) ?? null);
  const activeDefinition = activeName
    ? definitions?.itemByName.get(activeName)
    : undefined;
  let activeItemRequired: boolean | null = null;
  let activeItemStatus: QuestionnaireItemStatus | null = null;
  if (index >= 0) {
    activeItemRequired = activeDefinition
      ? !!activeDefinition.required
      : (activeItem?.required ?? false);
    activeItemStatus = activeItem?.status ?? (activeName ? "unanswered" : null);
  }
  const validationOrder = React.useMemo(
    () =>
      definitions
        ? definitions.enabledItems.flatMap((definition) => {
            const entry = renderedByName.get(definition.name);
            return entry ? [entry] : [];
          })
        : enabledItems,
    [definitions, renderedByName, enabledItems]
  );
  const total = order.length;
  const current = index < 0 ? 0 : index + 1;
  const first = total > 0 && index === 0;
  const last = total > 0 && index === total - 1;

  const goTo = React.useCallback(
    (name: string, target: "item" | "invalid" = "item") => {
      if (name === activeName) {
        return;
      }
      pendingFocus.current = { name, target };
      if (!controlled) {
        setUncontrolledItem(name);
      }
      onItemChange?.(name);
    },
    [activeName, controlled, onItemChange]
  );

  // Lands on an enabled item, and moves focus to the item the questionnaire moved to.
  React.useLayoutEffect(() => {
    if (total === 0) {
      return;
    }
    if (index < 0) {
      if (!controlled && activeName === null) {
        setUncontrolledItem(order[0].name);
        return;
      }
      goTo(order[0].name);
      return;
    }
    const pending = pendingFocus.current;
    const changed = previousName.current !== activeName;
    previousName.current = activeName;
    if (!pending || pending.name !== activeName) {
      if (controlled && changed) {
        pendingFocus.current = null;
        activeItem?.focus();
      }
      return;
    }
    if (pending.target === "invalid") {
      activeItem?.focusInvalid();
    } else {
      activeItem?.focus();
    }
    pendingFocus.current = null;
  }, [activeItem, activeName, controlled, index, order, goTo, total]);

  const registerItem = React.useCallback((entry: RegisteredItem) => {
    setRegistered((list) => {
      const index = list.findIndex(
        (other) => other.element === entry.element && other.name === entry.name
      );
      if (index < 0) {
        return [...list, entry];
      }
      if (list[index] === entry) {
        return list;
      }
      const next = list.slice();
      next[index] = entry;
      return next;
    });
    return () => {
      setRegistered((list) => {
        const next = list.filter((other) => other.element !== entry.element);
        return next.length === list.length ? list : next;
      });
    };
  }, []);

  const updateRegisteredItem = React.useCallback(() => {
    setRegistrationRevision((revision) => revision + 1);
  }, []);

  const goPrevious = React.useCallback(() => {
    if (index > 0) {
      goTo(order[index - 1].name);
    }
  }, [index, order, goTo]);

  const goNext = React.useCallback(() => {
    if (!activeItem || index >= total - 1) {
      return;
    }
    if (!activeItem.validate()) {
      activeItem.focusInvalid();
      return;
    }
    goTo(order[index + 1].name);
  }, [activeItem, index, order, goTo, total]);

  /** Next, or submit on the last item: Enter on an answer, and Ctrl or Cmd + Enter. */
  const advance = React.useCallback(() => {
    if (!activeItem) {
      return;
    }
    if (!activeItem.validate()) {
      activeItem.focusInvalid();
      return;
    }
    if (last) {
      form?.requestSubmit();
      return;
    }
    goTo(order[index + 1].name);
  }, [activeItem, form, goTo, index, last, order]);

  const skipCurrent = React.useCallback(() => {
    if (!activeItem || activeItem.required) {
      return;
    }
    activeItem.skip();
    if (!last) {
      goTo(order[index + 1].name);
      return;
    }
    queueMicrotask(() => {
      form?.requestSubmit();
    });
  }, [activeItem, form, goTo, index, last, order]);

  function handleReset(event: FormResetEvent) {
    onReset?.(event);
    if (event.defaultPrevented) {
      return;
    }
    for (const entry of registered) {
      entry.reset();
    }
    const target = definitions
      ? startingItem(definitions, defaultItem)
      : (enabledItems.find((entry) => entry.name === defaultItem)?.name ??
        enabledItems[0]?.name);
    if (target) {
      goTo(target);
    }
  }

  function handleSubmit(event: FormSubmitEvent) {
    const failing = validationOrder.find((entry) => !entry.validate());
    if (failing) {
      event.preventDefault();
      goTo(failing.name, "invalid");
      if (failing.name === activeName) {
        failing.focusInvalid();
        pendingFocus.current = null;
      }
      return;
    }
    onSubmit?.(event);
  }

  /** ArrowUp and ArrowDown move through the answers, ArrowLeft and ArrowRight through the items. */
  function handleArrowKey(
    event: React.KeyboardEvent<HTMLFormElement>,
    entry: RegisteredItem
  ) {
    const { key, target } = event;
    if (
      (key === "ArrowUp" || key === "ArrowDown") &&
      entry.moveAnswerFocus(target, key === "ArrowDown" ? "next" : "previous")
    ) {
      event.preventDefault();
      return true;
    }
    if (
      (key === "ArrowLeft" || key === "ArrowRight") &&
      !isEditable(target) &&
      !isRadio(target)
    ) {
      event.preventDefault();
      if (event.repeat) {
        return true;
      }
      if (key === "ArrowLeft") {
        goPrevious();
      } else if (entry.status !== "unanswered") {
        goNext();
      }
      return true;
    }
    return false;
  }

  /** A choice's letter or number picks it, outside a text answer. */
  function handleShortcutKey(
    event: React.KeyboardEvent<HTMLFormElement>,
    entry: RegisteredItem
  ) {
    if (!shortcutMode || isEditable(event.target)) {
      return;
    }
    const key = shortcutFor(event.key, shortcutMode);
    const answer = key ? entry.getAnswerByShortcut(key) : null;
    if (!answer) {
      return;
    }
    event.preventDefault();
    if (!event.repeat) {
      answer.element.focus();
      if (answer.type === "choice") {
        answer.element.click();
      }
    }
  }

  /** Enter on a chosen answer or a filled text answer moves on. */
  function handleEnterKey(
    event: React.KeyboardEvent<HTMLFormElement>,
    entry: RegisteredItem
  ) {
    const answer = entry.getAnswerByElement(event.target);
    if (!answer) {
      return;
    }
    event.preventDefault();
    if (!event.repeat && isAnswered(answer)) {
      advance();
    }
  }

  function handleKeyDown(event: React.KeyboardEvent<HTMLFormElement>) {
    if (
      event.defaultPrevented ||
      isComposing(event) ||
      !activeItem ||
      !(event.target instanceof Element)
    ) {
      return;
    }
    if (isAdvanceChord(event)) {
      event.preventDefault();
      if (!event.repeat) {
        advance();
      }
      return;
    }
    if (event.metaKey || event.ctrlKey || event.altKey) {
      return;
    }
    if (handleArrowKey(event, activeItem)) {
      return;
    }
    if (event.key === "Enter") {
      handleEnterKey(event, activeItem);
      return;
    }
    handleShortcutKey(event, activeItem);
  }

  const formRef = React.useCallback(
    (node: HTMLFormElement | null) => {
      setForm(node);
      assignRef(ref, node);
    },
    [ref]
  );

  const state: QuestionnaireProgressState = { current, first, last, total };
  const context = React.useMemo<QuestionnaireContextValue>(
    () => ({
      activeItem,
      activeItemName: activeName,
      activeItemRequired,
      activeItemStatus,
      current,
      domVersion,
      first,
      goNext,
      goPrevious,
      itemDefinitionByName: definitions?.itemByName ?? null,
      last,
      nativeValidation,
      registerItem,
      shortcuts: shortcutMode,
      skipCurrent,
      total,
      updateRegisteredItem,
    }),
    [
      activeItem,
      activeName,
      activeItemRequired,
      activeItemStatus,
      current,
      definitions,
      domVersion,
      first,
      goNext,
      goPrevious,
      last,
      nativeValidation,
      registerItem,
      shortcutMode,
      skipCurrent,
      total,
      updateRegisteredItem,
    ]
  );

  return {
    context,
    rootProps: {
      "data-shortcuts": shortcutMode ?? undefined,
      onKeyDown: handleKeyDown,
      onReset: handleReset,
      onSubmit: handleSubmit,
      ref: formRef,
    },
    state,
  };
}

/**
 * The form that holds the items and moves between them.
 *
 * @attr data-current The current item's place among the enabled ones, from 1.
 * @attr data-total How many items are enabled.
 * @attr data-first Present while the current item is the first.
 * @attr data-last Present while the current item is the last.
 * @attr {"letters" | "numbers"} data-shortcuts Mirrors `shortcuts`, when it's set.
 */
function Questionnaire({
  className,
  defaultItem,
  item,
  items,
  noValidate = true,
  onItemChange,
  onReset,
  onSubmit,
  ref,
  shortcuts,
  ...props
}: QuestionnaireProps) {
  const { context, rootProps, state } = useQuestionnaireRoot({
    defaultItem,
    item,
    items,
    noValidate,
    onItemChange,
    onReset,
    onSubmit,
    ref,
    shortcuts,
  });

  return (
    <QuestionnaireContext.Provider value={context}>
      {renderPart("form", {
        props: mergeProps(
          { ...rootProps, noValidate },
          {
            className: cn(
              "gap-4 flex w-full min-w-0 flex-col",
              className
            ),
            "data-slot": "questionnaire",
            ...props,
          }
        ),
        state,
      })}
    </QuestionnaireContext.Provider>
  );
}

export interface QuestionnaireProgressProps
  extends React.ComponentProps<"div"> {
  /**
   * The progress bar's name for screen readers.
   *
   * @default "Questionnaire progress"
   */
  "aria-label"?: string;
  /**
   * What it shows.
   *
   * @default "Question {current} of {total}"
   */
  children?: React.ReactNode;
  /**
   * Renders it as another element, or through a function of its props and `current`, `total`, `first` and `last`.
   *
   * @default <div>
   */
  render?: RenderProp<QuestionnaireProgressState>;
}

/**
 * Where the questionnaire is: "Question 2 of 5", as a progress bar.
 *
 * @attr data-current The current item's place among the enabled ones, from 1.
 * @attr data-total How many items are enabled.
 * @attr data-first Present while the current item is the first.
 * @attr data-last Present while the current item is the last.
 */
function QuestionnaireProgress({
  children,
  className,
  render,
  ...props
}: QuestionnaireProgressProps) {
  const { current, first, last, total } = useQuestionnaireContext(
    "QuestionnaireProgress"
  );
  const text = total ? `Question ${current} of ${total}` : undefined;

  return renderPart("div", {
    props: mergeProps(
      {
        "aria-label": "Questionnaire progress",
        "aria-live": "polite",
        "aria-valuemax": total || undefined,
        "aria-valuemin": total ? 1 : undefined,
        "aria-valuenow": total ? current : undefined,
        "aria-valuetext": text,
        children: children ?? text,
        role: "progressbar",
      },
      {
        className: cn(
          "text-xs min-h-[1lh] w-fit min-w-[14ch] font-medium text-muted-foreground tabular-nums",
          className
        ),
        "data-slot": "questionnaire-progress",
        ...props,
      }
    ),
    render,
    state: { current, first, last, total },
  });
}

export interface QuestionnaireItemProps
  extends Omit<React.ComponentProps<"fieldset">, "name" | "value"> {
  /** Takes the item out of the questionnaire: its navigation, its count and its answers. */
  disabled?: boolean;
  /** Shows the item's error, for a rule checked outside the questionnaire. */
  invalid?: boolean;
  /** Lets it take several answers, as checkboxes. */
  multiple?: boolean;
  /** The name its answers submit under, and how `items` and `item` refer to it. */
  name: string;
  /** Called when it becomes unanswered, answered or skipped. */
  onStatusChange?: (status: QuestionnaireItemStatus) => void;
  /** Needs an answer: Skip is hidden on it. */
  required?: boolean;
}

/** One question: its answers, whether it's answered, skipped or invalid, and its keyboard. */
function useQuestionnaireItem({
  ariaDescribedBy,
  ariaKeyShortcuts,
  disabled,
  invalid,
  multiple,
  name,
  onStatusChange,
  ref,
  required,
}: {
  ariaDescribedBy: string | undefined;
  ariaKeyShortcuts: string | undefined;
  disabled: boolean;
  invalid: boolean;
  multiple: boolean;
  name: string;
  onStatusChange: ((status: QuestionnaireItemStatus) => void) | undefined;
  ref: React.Ref<HTMLFieldSetElement> | undefined;
  required: boolean;
}) {
  const {
    activeItemName,
    domVersion,
    first,
    itemDefinitionByName,
    last,
    nativeValidation,
    registerItem,
    shortcuts,
    updateRegisteredItem,
  } = useQuestionnaireContext("QuestionnaireItem");
  const [element, setElement] = React.useState<HTMLFieldSetElement | null>(
    null
  );
  const [controls, setControls] = React.useState<AnswerControl[]>([]);
  const [attempted, setAttempted] = React.useState(false);
  const [selectedAnswerIds, setSelectedAnswerIds] = React.useState<string[]>(
    []
  );
  const [skipped, setSkipped] = React.useState(false);
  const [resetVersion, setResetVersion] = React.useState(0);
  const [descriptionIds, setDescriptionIds] = React.useState<string[]>([]);
  const [errorIds, setErrorIds] = React.useState<string[]>([]);
  // The answers its defaults check, which a reset puts back.
  const defaultAnswerIds = React.useRef<string[]>([]);
  const multipleRef = React.useRef(multiple);
  multipleRef.current = multiple;
  const previousMultiple = React.useRef(multiple);

  const active = !disabled && activeItemName === name;
  // biome-ignore lint/correctness/useExhaustiveDependencies: domVersion sorts the answers again when the page moves them.
  const ordered = React.useMemo(
    () => [...controls].sort(inPageOrder),
    [controls, domVersion]
  );
  const enabled = React.useMemo(
    () => ordered.filter((control) => !control.disabled),
    [ordered]
  );
  const answered = enabled.some((control) =>
    selectedAnswerIds.includes(control.id)
  );
  const status = statusOf(skipped, answered);
  const skippedOptional = status === "skipped" && !required;
  const valid =
    disabled || skippedOptional || (!invalid && status === "answered");
  const showInvalid =
    !(disabled || skippedOptional) && (invalid || (attempted && !valid));
  const hasInputAnswer = enabled.some((control) => control.type === "input");
  const lastStatus = React.useRef(status);
  const definition = itemDefinitionByName?.get(name);
  const shortcutByChoiceValue = React.useMemo(
    () =>
      itemDefinitionByName ? choiceShortcuts(definition, shortcuts) : null,
    [definition, itemDefinitionByName, shortcuts]
  );
  const shortcutByAnswerId = React.useMemo(() => {
    if (shortcutByChoiceValue) {
      return new Map<string, string>();
    }
    const keys = shortcutKeys(shortcuts);
    const choices = enabled.filter((control) => control.type === "choice");
    return new Map(
      choices
        .slice(0, keys.length)
        .map((control, index) => [control.id, keys[index]])
    );
  }, [enabled, shortcutByChoiceValue, shortcuts]);

  React.useLayoutEffect(() => {
    if (lastStatus.current !== status) {
      lastStatus.current = status;
      onStatusChange?.(status);
    }
  }, [onStatusChange, status]);

  const registerAnswerControl = React.useCallback((control: AnswerControl) => {
    setControls((list) => {
      const index = list.findIndex(
        (other) => other.element === control.element && other.id === control.id
      );
      if (index < 0) {
        return [...list, control];
      }
      const current = list[index];
      if (
        current === control ||
        (current.disabled === control.disabled &&
          current.type === control.type &&
          (current.type !== "choice" ||
            (control.type === "choice" &&
              current.ownDisabled === control.ownDisabled &&
              current.value === control.value)))
      ) {
        return list;
      }
      const next = list.slice();
      next[index] = control;
      return next;
    });
    return () => {
      setControls((list) => {
        const next = list.filter(
          (other) => other.element !== control.element && other.id !== control.id
        );
        return next.length === list.length ? list : next;
      });
    };
  }, []);

  const setSelection = React.useCallback(
    (id: string, on: boolean) => {
      setSelectedAnswerIds((ids) => select(ids, id, on, multiple));
    },
    [multiple]
  );

  const setAnswerSelectionFromInteraction = React.useCallback(
    (id: string, on: boolean) => {
      setSkipped(false);
      setSelection(id, on);
    },
    [setSelection]
  );

  const syncControlledAnswerSelection = React.useCallback(
    (id: string, on: boolean) => {
      if (on) {
        setSkipped(false);
      }
      setSelection(id, on);
    },
    [setSelection]
  );

  /** An answer that mounts checked (or filled) by default is selected, unless a single-answer item has one already. */
  const registerAnswerSelection = React.useCallback(
    (id: string, on: boolean) => {
      if (on) {
        defaultAnswerIds.current = [
          ...defaultAnswerIds.current.filter((other) => other !== id),
          id,
        ];
        setSelectedAnswerIds((ids) => {
          if (multipleRef.current) {
            return ids.includes(id) ? ids : [...ids, id];
          }
          return ids.length ? ids : [id];
        });
      }
      return () => {
        defaultAnswerIds.current = defaultAnswerIds.current.filter(
          (other) => other !== id
        );
        setSelectedAnswerIds((ids) => ids.filter((other) => other !== id));
      };
    },
    []
  );

  const setAnswerDefault = React.useCallback((id: string, on: boolean) => {
    if (on) {
      if (!defaultAnswerIds.current.includes(id)) {
        defaultAnswerIds.current = [...defaultAnswerIds.current, id];
      }
      return;
    }
    defaultAnswerIds.current = defaultAnswerIds.current.filter(
      (other) => other !== id
    );
  }, []);

  const registerDescription = React.useCallback((id: string) => {
    setDescriptionIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    return () => {
      setDescriptionIds((ids) => ids.filter((other) => other !== id));
    };
  }, []);

  const registerError = React.useCallback((id: string) => {
    setErrorIds((ids) => (ids.includes(id) ? ids : [...ids, id]));
    return () => {
      setErrorIds((ids) => ids.filter((other) => other !== id));
    };
  }, []);

  const validate = React.useCallback(() => {
    setAttempted(true);
    if (!valid) {
      return false;
    }
    if (!nativeValidation) {
      return true;
    }
    const failing = enabled.find(
      (control) =>
        isAnswered(control) &&
        control.element.willValidate &&
        !control.element.validity.valid
    );
    if (failing) {
      failing.element.focus();
      failing.element.reportValidity();
      return false;
    }
    return true;
  }, [enabled, nativeValidation, valid]);

  const focus = React.useCallback(() => {
    element?.focus();
  }, [element]);

  const focusInvalid = React.useCallback(() => {
    const filled = element?.querySelector<HTMLElement>(
      "input[data-filled][name]:not(:disabled)"
    );
    const firstField = element?.querySelector<HTMLElement>(
      "input:not([type=hidden]):not(:disabled), textarea:not(:disabled)"
    );
    (filled ?? firstField ?? element)?.focus();
  }, [element]);

  const reset = React.useCallback(() => {
    setAttempted(false);
    setSkipped(false);
    setSelectedAnswerIds(
      multiple
        ? [...defaultAnswerIds.current]
        : defaultAnswerIds.current.slice(0, 1)
    );
    setResetVersion((version) => version + 1);
  }, [multiple]);

  const skip = React.useCallback(() => {
    if (!required) {
      setSelectedAnswerIds([]);
      setSkipped(true);
    }
  }, [required]);

  // Turning `multiple` off keeps only the first checked answer.
  React.useLayoutEffect(() => {
    const was = previousMultiple.current;
    previousMultiple.current = multiple;
    if (!was || multiple) {
      return;
    }
    setSelectedAnswerIds((ids) => {
      const kept = enabled.find((control) => ids.includes(control.id));
      return kept ? [kept.id] : [];
    });
  }, [enabled, multiple]);

  const getAnswerByElement = React.useCallback(
    (el: EventTarget) =>
      enabled.find((control) => control.element === el) ?? null,
    [enabled]
  );

  const getAnswerByShortcut = React.useCallback(
    (key: string) => {
      if (shortcutByChoiceValue) {
        const value = [...shortcutByChoiceValue.entries()].find(
          ([, shortcut]) => shortcut === key
        )?.[0];
        return (
          enabled.find(
            (control) => control.type === "choice" && control.value === value
          ) ?? null
        );
      }
      const id = [...shortcutByAnswerId.entries()].find(
        ([, shortcut]) => shortcut === key
      )?.[0];
      return enabled.find((control) => control.id === id) ?? null;
    },
    [enabled, shortcutByAnswerId, shortcutByChoiceValue]
  );

  /** Focuses the next or previous answer (and picks it, in a single-answer item); radios move themselves. */
  const moveAnswerFocus = React.useCallback(
    (target: EventTarget, direction: "next" | "previous") => {
      const index = enabled.findIndex((control) => control.element === target);
      const currentControl = index < 0 ? null : (enabled[index] ?? null);
      if (
        !enabled.length ||
        (isEditable(target) && !isEmptyText(currentControl)) ||
        (index < 0 && target !== element)
      ) {
        return false;
      }
      const next = answerAfter(enabled, index, direction);
      if (
        !next ||
        next.element === target ||
        (index >= 0 && isRadio(target) && isRadio(next.element))
      ) {
        return false;
      }
      next.element.focus();
      if (next.type === "choice" && isRadio(next.element)) {
        next.element.click();
      }
      return true;
    },
    [enabled, element]
  );

  const choices = React.useMemo(
    () =>
      ordered.flatMap((control) =>
        control.type === "choice"
          ? [{ disabled: control.ownDisabled, value: control.value }]
          : []
      ),
    [ordered]
  );
  const latest = React.useRef({
    choices,
    disabled,
    focus,
    focusInvalid,
    getAnswerByElement,
    getAnswerByShortcut,
    moveAnswerFocus,
    required,
    reset,
    skip,
    status,
    validate,
  });
  React.useLayoutEffect(() => {
    latest.current = {
      choices,
      disabled,
      focus,
      focusInvalid,
      getAnswerByElement,
      getAnswerByShortcut,
      moveAnswerFocus,
      required,
      reset,
      skip,
      status,
      validate,
    };
  });

  const registeredItem = React.useMemo<RegisteredItem | null>(
    () =>
      element
        ? {
            get choices() {
              return latest.current.choices;
            },
            get disabled() {
              return latest.current.disabled;
            },
            element,
            focus: () => latest.current.focus(),
            focusInvalid: () => latest.current.focusInvalid(),
            getAnswerByElement: (target) =>
              latest.current.getAnswerByElement(target),
            getAnswerByShortcut: (key) =>
              latest.current.getAnswerByShortcut(key),
            moveAnswerFocus: (target, direction) =>
              latest.current.moveAnswerFocus(target, direction),
            name,
            get required() {
              return latest.current.required;
            },
            reset: () => latest.current.reset(),
            skip: () => latest.current.skip(),
            get status() {
              return latest.current.status;
            },
            validate: () => latest.current.validate(),
          }
        : null,
    [element, name]
  );

  React.useLayoutEffect(
    () => (registeredItem ? registerItem(registeredItem) : undefined),
    [registeredItem, registerItem]
  );

  const registrationSnapshot = React.useRef<string | null>(null);
  React.useLayoutEffect(() => {
    const snapshot = [
      disabled,
      required,
      status,
      ...choices.flatMap((choice) => [choice.value, choice.disabled]),
    ].join("\u0000");
    if (registrationSnapshot.current === snapshot) {
      return;
    }
    registrationSnapshot.current = snapshot;
    updateRegisteredItem();
  }, [choices, disabled, required, status, updateRegisteredItem]);

  const context = React.useMemo<ItemContextValue>(
    () => ({
      active,
      disabled,
      hasInputAnswer,
      invalid: showInvalid,
      multiple,
      name,
      registerAnswerControl,
      registerAnswerSelection,
      registerDescription,
      registerError,
      required,
      resetVersion,
      selectedAnswerIds,
      setAnswerDefault,
      setAnswerSelectionFromInteraction,
      shortcutByAnswerId,
      shortcutByChoiceValue,
      shortcuts,
      status,
      syncControlledAnswerSelection,
    }),
    [
      active,
      disabled,
      hasInputAnswer,
      showInvalid,
      multiple,
      name,
      registerAnswerControl,
      registerAnswerSelection,
      registerDescription,
      registerError,
      required,
      resetVersion,
      selectedAnswerIds,
      setAnswerDefault,
      setAnswerSelectionFromInteraction,
      shortcutByAnswerId,
      shortcutByChoiceValue,
      shortcuts,
      status,
      syncControlledAnswerSelection,
    ]
  );

  const itemRef = React.useCallback(
    (node: HTMLFieldSetElement | null) => {
      setElement(node);
      assignRef(ref, node);
    },
    [ref]
  );

  const describedBy =
    [...descriptionIds, ...(showInvalid ? errorIds : []), ariaDescribedBy]
      .filter(Boolean)
      .join(" ") || undefined;
  const keys =
    [
      ariaKeyShortcuts,
      active ? "Meta+Enter Control+Enter" : undefined,
      active && enabled.length ? "ArrowUp ArrowDown" : undefined,
      active && !first ? "ArrowLeft" : undefined,
      active && !last && status !== "unanswered" ? "ArrowRight" : undefined,
    ]
      .filter(Boolean)
      .join(" ") || undefined;

  const state: QuestionnaireItemState = {
    active,
    disabled,
    invalid: showInvalid,
    multiple,
    required,
    status,
  };

  return {
    context,
    itemProps: {
      "aria-describedby": describedBy,
      "aria-invalid": showInvalid || undefined,
      "aria-keyshortcuts": keys,
      disabled,
      hidden: !active,
      inert: !active,
      ref: itemRef,
      tabIndex: -1,
    },
    state,
  };
}

/**
 * One question, a fieldset, shown while it's the current item.
 *
 * @attr data-active Present while it's the current item.
 * @attr data-disabled Present when it's disabled.
 * @attr data-invalid Present while it shows its error: after a failed check, or with `invalid`.
 * @attr data-multiple Present when it takes several answers.
 * @attr data-required Present when it needs an answer.
 * @attr {"unanswered" | "answered" | "skipped"} data-status Whether it's answered or skipped.
 */
function QuestionnaireItem({
  "aria-describedby": ariaDescribedBy,
  "aria-keyshortcuts": ariaKeyShortcuts,
  children,
  className,
  disabled = false,
  invalid = false,
  multiple = false,
  name,
  onStatusChange,
  ref,
  required = false,
  ...props
}: QuestionnaireItemProps) {
  const { context, itemProps, state } = useQuestionnaireItem({
    ariaDescribedBy,
    ariaKeyShortcuts,
    disabled,
    invalid,
    multiple,
    name,
    onStatusChange,
    ref,
    required,
  });

  return (
    <ItemContext.Provider value={context}>
      {renderPart("fieldset", {
        props: mergeProps(
          { ...itemProps, children },
          {
            className: cn(
              "flex flex-col gap-4 min-w-0 border-0 p-0 outline-none",
              className
            ),
            "data-slot": "questionnaire-item",
            ...props,
          }
        ),
        state,
      })}
    </ItemContext.Provider>
  );
}

export interface QuestionnaireTitleProps
  extends React.ComponentProps<"legend"> {
  /**
   * Renders it as another element, such as a card's title.
   *
   * @default <legend>
   */
  render?: RenderProp<Record<string, never>>;
}

function QuestionnaireTitle({
  className,
  render,
  ...props
}: QuestionnaireTitleProps) {
  useItemContext("QuestionnaireTitle");

  return renderPart("legend", {
    props: {
      className: cn(
        "text-base leading-snug font-medium [&:not(:has(~[data-slot=questionnaire-description]))]:mb-4 font-heading text-pretty",
        className
      ),
      "data-slot": "questionnaire-title",
      ...props,
    },
    render,
    state: {},
  });
}

export interface QuestionnaireDescriptionProps
  extends React.ComponentProps<"p"> {
  /**
   * Renders it as another element, such as a card's description.
   *
   * @default <p>
   */
  render?: RenderProp<Record<string, never>>;
}

function QuestionnaireDescription({
  className,
  id,
  render,
  ...props
}: QuestionnaireDescriptionProps) {
  const { registerDescription } = useItemContext("QuestionnaireDescription");
  const generatedId = React.useId();
  const descriptionId = id ?? generatedId;

  React.useLayoutEffect(
    () => registerDescription(descriptionId),
    [descriptionId, registerDescription]
  );

  return renderPart("p", {
    props: {
      className: cn(
        "text-sm text-pretty text-muted-foreground",
        className
      ),
      "data-slot": "questionnaire-description",
      id: descriptionId,
      ...props,
    },
    render,
    state: {},
  });
}

export interface QuestionnaireChoicesProps extends React.ComponentProps<"div"> {
  /**
   * Renders it as another element, or through a function of its props and `shortcuts`.
   *
   * @default <div>
   */
  render?: RenderProp<{ shortcuts: QuestionnaireShortcutMode | null }>;
}

/**
 * The item's choices.
 *
 * @attr {"letters" | "numbers"} data-shortcuts Mirrors the questionnaire's `shortcuts`, when it's set.
 */
function QuestionnaireChoices({
  className,
  render,
  ...props
}: QuestionnaireChoicesProps) {
  const { shortcuts } = useItemContext("QuestionnaireChoices");

  return renderPart("div", {
    props: {
      className: cn(
        "gap-2 group/questionnaire-choices grid min-w-0",
        className
      ),
      "data-slot": "questionnaire-choices",
      ...props,
    },
    render,
    state: { shortcuts },
  });
}

export interface QuestionnaireChoiceProps
  extends Omit<React.ComponentProps<"label">, "onChange"> {
  /** Whether it's checked, to control it. */
  checked?: boolean;
  /** Whether it starts checked, and is checked again after a reset. */
  defaultChecked?: boolean;
  /** Keeps it from being picked. */
  disabled?: boolean;
  /** Called when its input is checked or cleared. */
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  /**
   * Renders it as another element, or through a function of its props and its state: `checked`, `disabled`, `invalid`, `shortcut` and `type`.
   *
   * @default <label>
   */
  render?: RenderProp<QuestionnaireChoiceState>;
  /** What it submits under its item's `name`. */
  value: string;
}

/** A choice's input: checked from the item's answers, or from `checked`. */
function useChoice({
  checked,
  defaultChecked,
  disabled,
  onChange,
  value,
}: {
  checked: boolean | undefined;
  defaultChecked: boolean;
  disabled: boolean;
  onChange: React.ChangeEventHandler<HTMLInputElement> | undefined;
  value: string;
}) {
  const item = useItemContext("QuestionnaireChoice");
  const {
    registerAnswerControl,
    registerAnswerSelection,
    resetVersion,
    setAnswerDefault,
    syncControlledAnswerSelection,
  } = item;
  const id = React.useId();
  const [element, setElement] = React.useState<HTMLInputElement | null>(null);
  const initialDefault = React.useRef(defaultChecked);
  const isDisabled = item.disabled || disabled;
  const selected = item.selectedAnswerIds.includes(id);
  const isChecked =
    checked === undefined ? selected : item.status !== "skipped" && checked;
  const type = item.multiple ? "checkbox" : "radio";
  const shortcut =
    item.shortcutByChoiceValue?.get(value) ??
    item.shortcutByAnswerId.get(id) ??
    null;

  React.useLayoutEffect(
    () => registerAnswerSelection(id, initialDefault.current),
    [id, registerAnswerSelection]
  );

  React.useLayoutEffect(() => {
    setAnswerDefault(id, defaultChecked);
  }, [id, defaultChecked, setAnswerDefault]);

  React.useLayoutEffect(
    () =>
      element
        ? registerAnswerControl({
            disabled: isDisabled,
            element,
            id,
            ownDisabled: disabled,
            type: "choice",
            value,
          })
        : undefined,
    [id, disabled, isDisabled, element, registerAnswerControl, value]
  );

  // biome-ignore lint/correctness/useExhaustiveDependencies: a reset puts a controlled choice's answer back.
  React.useLayoutEffect(() => {
    if (checked !== undefined) {
      syncControlledAnswerSelection(id, checked);
    }
  }, [id, checked, resetVersion, syncControlledAnswerSelection]);

  React.useLayoutEffect(() => {
    if (!element) {
      return;
    }
    element.defaultChecked = checked ?? defaultChecked;
    if (resetVersion > 0) {
      element.checked = isChecked;
    }
  }, [isChecked, checked, defaultChecked, element, resetVersion]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    if (event.defaultPrevented) {
      return;
    }
    if (checked === undefined) {
      item.setAnswerSelectionFromInteraction(id, event.target.checked);
      return;
    }
    // Picking a skipped item's controlled choice again answers it.
    if (item.status === "skipped" && checked === event.target.checked) {
      item.setAnswerSelectionFromInteraction(id, checked);
    }
  }

  const state: QuestionnaireChoiceState = {
    checked: isChecked,
    disabled: isDisabled,
    invalid: item.invalid,
    shortcut,
    type,
  };

  return {
    inputProps: {
      "aria-invalid": item.invalid || undefined,
      "aria-keyshortcuts": keyShortcuts(shortcut, !isDisabled && isChecked),
      checked: isChecked,
      disabled: isDisabled,
      id,
      name: item.status === "skipped" ? undefined : item.name,
      onChange: handleChange,
      ref: setElement,
      required: item.required && !item.multiple && !item.hasInputAnswer,
      type,
      value,
    },
    state,
  };
}

/**
 * One answer: a label around a radio, or a checkbox when the item is `multiple`.
 *
 * @attr data-checked Present when it's picked.
 * @attr data-unchecked Present when it isn't.
 * @attr data-disabled Present when it's disabled, or its item is.
 * @attr data-invalid Present while its item shows its error.
 * @attr data-shortcut Its key, a letter or a number, when the questionnaire has `shortcuts`.
 * @attr {"radio" | "checkbox"} data-type Its input's type.
 */
function QuestionnaireChoice({
  checked,
  children,
  className,
  defaultChecked = false,
  disabled = false,
  onChange,
  render,
  value,
  ...props
}: QuestionnaireChoiceProps) {
  const { inputProps, state } = useChoice({
    checked,
    defaultChecked,
    disabled,
    onChange,
    value,
  });

  return renderPart("label", {
    mapping: CHECKED,
    props: {
      children: (
        <>
          {renderPart("input", {
            mapping: CHECKED,
            props: {
              ...inputProps,
              className:
                "cn-questionnaire-choice-input absolute inset-0 z-10 size-full cursor-pointer opacity-0",
              "data-slot": "questionnaire-choice-input",
            },
            state,
          })}
          <span
            aria-hidden="true"
            className="border-input dark:bg-input/30 group-data-checked/questionnaire-choice:bg-primary dark:group-data-checked/questionnaire-choice:bg-primary group-data-checked/questionnaire-choice:text-primary-foreground group-data-checked/questionnaire-choice:border-primary size-4 translate-y-[--spacing(0.45)] group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 rounded-[4px] pointer-events-none relative flex shrink-0 items-center justify-center border group-data-[type=radio]/questionnaire-choice:rounded-full"
            data-slot="questionnaire-choice-indicator"
          >
            <span
              className="bg-primary-foreground size-2 hidden rounded-full group-data-checked/questionnaire-choice:block group-data-[type=checkbox]/questionnaire-choice:hidden"
              data-slot="questionnaire-choice-indicator-dot"
            />
            <CheckIcon
              aria-hidden="true"
              className="hidden size-4 group-data-checked/questionnaire-choice:block group-data-[type=radio]/questionnaire-choice:hidden"
              data-slot="questionnaire-choice-indicator-check"
            />
          </span>
          <span
            className="gap-0.5 flex min-w-0 flex-1 flex-col leading-snug"
            data-slot="questionnaire-choice-label"
          >
            {children}
          </span>
          {renderPart("span", {
            props: {
              "aria-hidden": true,
              children: state.shortcut,
              className:
                "cn-questionnaire-choice-shortcut border-input bg-background text-muted-foreground size-5 translate-y-[--spacing(0.45)] group-has-data-[slot=questionnaire-choice-description]/questionnaire-choice:translate-y-0.5 items-center justify-center rounded-md border font-mono text-[0.625rem] font-medium leading-none pointer-events-none ms-auto hidden shrink-0 group-data-[shortcut]/questionnaire-choice:inline-flex",
              "data-slot": "questionnaire-choice-shortcut",
              hidden: state.shortcut === null,
            },
            state: { shortcut: state.shortcut },
          })}
        </>
      ),
      className: cn(
        "border-input dark:bg-input/20 hover:bg-muted/50 data-checked:border-primary/40 data-checked:bg-muted dark:data-checked:bg-muted data-invalid:border-destructive has-[>input:focus-visible]:border-ring has-[>input:focus-visible]:ring-ring/50 gap-2.5 rounded-lg border bg-transparent px-3 py-2.5 text-sm has-[>input:focus-visible]:ring-3 group/questionnaire-choice relative flex min-h-11 cursor-pointer select-none items-start text-start outline-none transition-colors",
        "data-disabled:pointer-events-none data-disabled:cursor-not-allowed data-disabled:opacity-50",
        className
      ),
      "data-slot": "questionnaire-choice",
      ...props,
    },
    render,
    state,
  });
}

function QuestionnaireChoiceDescription({
  className,
  ...props
}: React.ComponentProps<"span">) {
  return (
    <span
      className={cn("text-muted-foreground", className)}
      data-slot="questionnaire-choice-description"
      {...props}
    />
  );
}

export interface QuestionnaireInputProps
  extends Omit<React.ComponentProps<"input">, "form" | "name" | "type"> {
  /** The answer it starts with, and goes back to on a reset, when `value` isn't controlled. */
  defaultValue?: React.ComponentProps<"input">["defaultValue"];
  /**
   * Keeps it from being typed in. A disabled item disables it too.
   *
   * @default false
   */
  disabled?: boolean;
  /** Called as the answer is typed. */
  onChange?: React.ChangeEventHandler<HTMLInputElement>;
  /**
   * Renders it as another element, or through a function of its props and its state: `disabled`, `filled` and `invalid`.
   *
   * @default <input>
   */
  render?: RenderProp<QuestionnaireInputState>;
  /**
   * The kind of answer it takes.
   *
   * @default "text"
   */
  type?: QuestionnaireInputType;
  /** The answer, to control it. */
  value?: React.ComponentProps<"input">["value"];
}

/** A typed answer: it submits under the item's name in place of a choice once it holds text. */
function useAnswerInput({
  defaultValue,
  disabled,
  onChange,
  ref,
  type,
  value,
}: {
  defaultValue: QuestionnaireInputProps["defaultValue"];
  disabled: boolean;
  onChange: React.ChangeEventHandler<HTMLInputElement> | undefined;
  ref: React.Ref<HTMLInputElement> | undefined;
  type: QuestionnaireInputType;
  value: QuestionnaireInputProps["value"];
}) {
  const item = useItemContext("QuestionnaireInput");
  const {
    registerAnswerControl,
    registerAnswerSelection,
    resetVersion,
    setAnswerDefault,
    syncControlledAnswerSelection,
  } = item;
  const id = React.useId();
  const inputRef = React.useRef<HTMLInputElement | null>(null);
  const defaultFilled = hasText(defaultValue);
  const initialFilled = React.useRef(defaultFilled);
  const controlled = value !== undefined;
  const valueFilled = hasText(value);
  const [filledState, setFilled] = React.useState(defaultFilled);
  const isDisabled = item.disabled || disabled;
  const filled = controlled ? valueFilled : filledState;
  const selected = item.selectedAnswerIds.includes(id);

  React.useLayoutEffect(
    () => registerAnswerSelection(id, initialFilled.current),
    [id, registerAnswerSelection]
  );

  React.useLayoutEffect(() => {
    setAnswerDefault(id, defaultFilled);
  }, [defaultFilled, id, setAnswerDefault]);

  React.useLayoutEffect(() => {
    const el = inputRef.current;
    return el
      ? registerAnswerControl({
          disabled: isDisabled,
          element: el,
          id,
          type: "input",
        })
      : undefined;
  }, [isDisabled, id, registerAnswerControl]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: each keystroke in a controlled input selects it again, as typing does in an uncontrolled one, and a reset puts it back.
  React.useLayoutEffect(() => {
    if (controlled) {
      syncControlledAnswerSelection(id, valueFilled);
      return;
    }
    if (resetVersion > 0) {
      setFilled(defaultFilled);
    }
  }, [
    controlled,
    valueFilled,
    value,
    defaultFilled,
    id,
    resetVersion,
    syncControlledAnswerSelection,
  ]);

  React.useLayoutEffect(() => {
    const el = inputRef.current;
    if (el && controlled) {
      el.defaultValue = String(value);
    }
  }, [controlled, value]);

  function handleChange(event: React.ChangeEvent<HTMLInputElement>) {
    onChange?.(event);
    if (event.defaultPrevented) {
      return;
    }
    const has = event.target.value.trim().length > 0;
    if (!controlled) {
      setFilled(has);
      item.setAnswerSelectionFromInteraction(id, has);
    }
  }

  const mergedRef = React.useCallback(
    (node: HTMLInputElement | null) => {
      inputRef.current = node;
      assignRef(ref, node);
    },
    [ref]
  );

  const state: QuestionnaireInputState = {
    disabled: isDisabled,
    filled,
    invalid: item.invalid,
  };

  return {
    inputProps: {
      "aria-invalid": item.invalid || undefined,
      "aria-keyshortcuts": keyShortcuts(
        null,
        !isDisabled && filled && selected
      ),
      defaultValue: controlled ? undefined : defaultValue,
      disabled: isDisabled,
      // Out of the form while a choice holds the answer.
      form: selected ? undefined : "",
      id,
      name: selected ? item.name : undefined,
      onChange: handleChange,
      ref: mergedRef,
      type,
      value: controlled ? value : undefined,
    },
    state,
  };
}

/**
 * A typed answer: once it holds text, it answers the item in place of a choice.
 *
 * @attr data-disabled Present when it's disabled, or its item is.
 * @attr data-empty Present while it holds no text.
 * @attr data-filled Present while it holds text.
 * @attr data-invalid Present while its item shows its error.
 */
function QuestionnaireInput({
  className,
  defaultValue,
  disabled = false,
  onChange,
  ref,
  render,
  type = "text",
  value,
  ...props
}: QuestionnaireInputProps) {
  const { inputProps, state } = useAnswerInput({
    defaultValue,
    disabled,
    onChange,
    ref,
    type,
    value,
  });

  return (
    <div
      className="w-full group/questionnaire-input relative min-w-0"
      data-slot="questionnaire-input-wrapper"
    >
      {renderPart("input", {
        mapping: FILLED,
        props: mergeProps(inputProps, {
          className: cn(
            "dark:bg-input/30 border-input focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 disabled:bg-input/50 dark:disabled:bg-input/80 h-8 rounded-lg border bg-transparent px-2.5 py-1 text-base focus-visible:ring-3 aria-invalid:ring-3 md:text-sm min-h-11 w-full min-w-0 outline-none transition-[color,box-shadow,background-color] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 sm:min-h-0",
            "selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground",
            className
          ),
          "data-slot": "questionnaire-input",
          ...props,
        }),
        render,
        state,
      })}
    </div>
  );
}

export interface QuestionnaireErrorProps extends React.ComponentProps<"p"> {
  /** The message: "Choose an answer to continue." on a required item, "Choose an answer or skip this question." on another, when unset. */
  children?: React.ReactNode;
  /**
   * Renders it as another element, or through a function of its props and `invalid`.
   *
   * @default <p>
   */
  render?: RenderProp<{ invalid: boolean }>;
}

/**
 * The item's error, shown while the item is invalid.
 *
 * @attr data-invalid Present while it shows.
 */
function QuestionnaireError({
  children,
  className,
  id,
  render,
  ...props
}: QuestionnaireErrorProps) {
  const { invalid, registerError, required } =
    useItemContext("QuestionnaireError");
  const generatedId = React.useId();
  const errorId = id ?? generatedId;

  React.useLayoutEffect(() => registerError(errorId), [errorId, registerError]);

  return renderPart("p", {
    props: mergeProps(
      {
        children:
          children ??
          (required
            ? "Choose an answer to continue."
            : "Choose an answer or skip this question."),
        hidden: !invalid,
        id: errorId,
        role: invalid ? "alert" : undefined,
      },
      {
        className: cn("mt-2 text-sm text-destructive", className),
        "data-slot": "questionnaire-error",
        ...props,
      }
    ),
    render,
    state: { invalid },
  });
}

function QuestionnaireActions({
  className,
  ...props
}: React.ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "gap-2 sm:min-h-8 grid min-h-11 w-full grid-cols-[minmax(0,1fr)_auto_auto] items-center",
        className
      )}
      data-slot="questionnaire-actions"
      {...props}
    />
  );
}

export interface QuestionnaireNavigationProps
  extends React.ComponentProps<"button">,
    Pick<React.ComponentProps<typeof Button>, "size" | "variant"> {
  /** Renders it as another element, or through a function of its props and its state: `disabled`, `shortcut`, `status` and `visible`. */
  render?: RenderProp<QuestionnaireNavigationState>;
}

/** A navigation button: hidden and inert where it doesn't apply, with its shortcut while it does. */
const renderNavigation = ({
  disabled,
  props,
  render,
  shortcut,
  status,
  tabIndex,
  visible,
}: {
  disabled: boolean;
  props: Props;
  render: RenderProp<QuestionnaireNavigationState> | undefined;
  shortcut: "Enter" | null;
  status: QuestionnaireItemStatus | null;
  tabIndex: number | undefined;
  visible: boolean;
}) => {
  const activeShortcut = visible && !disabled ? shortcut : null;
  return renderPart("button", {
    mapping: VISIBLE,
    props: mergeProps(
      {
        "aria-hidden": !visible || undefined,
        "aria-keyshortcuts": activeShortcut ?? undefined,
        disabled,
        hidden: !visible,
        inert: !visible,
        tabIndex: visible ? tabIndex : -1,
      },
      props
    ),
    render,
    state: { disabled, shortcut: activeShortcut, status, visible },
  });
};

/**
 * Goes back an item. Hidden on the first.
 *
 * @attr data-visible Present while it applies: past the first item.
 * @attr data-hidden Present while it doesn't.
 * @attr data-disabled Present when it's disabled.
 * @attr {"unanswered" | "answered" | "skipped"} data-status The current item's status.
 */
function QuestionnairePrevious({
  children,
  className,
  disabled = false,
  onClick,
  render,
  size = "md",
  tabIndex,
  type = "button",
  variant = "outline",
  ...props
}: QuestionnaireNavigationProps) {
  const { activeItemStatus, first, goPrevious, total } =
    useQuestionnaireContext("QuestionnairePrevious");

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (!event.defaultPrevented) {
      goPrevious();
    }
  }

  return renderNavigation({
    disabled,
    props: {
      children: children ?? "Previous",
      className: cn(
        buttonVariants({ size, variant }),
        "cn-questionnaire-previous col-start-1 row-start-1 min-h-11 justify-self-start sm:min-h-0",
        className
      ),
      "data-size": size,
      "data-slot": "questionnaire-previous",
      "data-variant": variant,
      onClick: handleClick,
      type,
      ...props,
    },
    render,
    shortcut: null,
    status: activeItemStatus,
    tabIndex,
    visible: total > 1 && !first,
  });
}

/**
 * Skips the current item. Hidden on a required one.
 *
 * @attr data-visible Present while it applies: on an item that isn't required.
 * @attr data-hidden Present while it doesn't.
 * @attr data-disabled Present when it's disabled.
 * @attr {"unanswered" | "answered" | "skipped"} data-status The current item's status.
 */
function QuestionnaireSkip({
  children,
  className,
  disabled = false,
  onClick,
  render,
  size = "md",
  tabIndex,
  type = "button",
  variant = "outline",
  ...props
}: QuestionnaireNavigationProps) {
  const { activeItemRequired, activeItemStatus, skipCurrent } =
    useQuestionnaireContext("QuestionnaireSkip");

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (!event.defaultPrevented) {
      skipCurrent();
    }
  }

  return renderNavigation({
    disabled,
    props: {
      children: children ?? "Skip",
      className: cn(
        buttonVariants({ size, variant }),
        "cn-questionnaire-skip col-start-2 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        className
      ),
      "data-size": size,
      "data-slot": "questionnaire-skip",
      "data-variant": variant,
      onClick: handleClick,
      type,
      ...props,
    },
    render,
    shortcut: null,
    status: activeItemStatus,
    tabIndex,
    visible: activeItemRequired === false,
  });
}

/**
 * Goes to the next item. Hidden on the last, where Submit shows.
 *
 * @attr data-visible Present while it applies: before the last item.
 * @attr data-hidden Present while it doesn't.
 * @attr data-disabled Present when it's disabled.
 * @attr {"Enter"} data-shortcut `Enter`, its key, while it's shown and enabled.
 * @attr {"unanswered" | "answered" | "skipped"} data-status The current item's status.
 */
function QuestionnaireNext({
  children,
  className,
  disabled = false,
  onClick,
  render,
  size = "md",
  tabIndex,
  type = "button",
  variant = "default",
  ...props
}: QuestionnaireNavigationProps) {
  const { activeItemStatus, goNext, last, total } =
    useQuestionnaireContext("QuestionnaireNext");

  function handleClick(event: React.MouseEvent<HTMLButtonElement>) {
    onClick?.(event);
    if (!event.defaultPrevented) {
      goNext();
    }
  }

  return renderNavigation({
    disabled,
    props: {
      children: children ?? "Next",
      className: cn(
        buttonVariants({ size, variant }),
        "cn-questionnaire-next col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        className
      ),
      "data-size": size,
      "data-slot": "questionnaire-next",
      "data-variant": variant,
      onClick: handleClick,
      type,
      ...props,
    },
    render,
    shortcut: "Enter",
    status: activeItemStatus,
    tabIndex,
    visible: total > 1 && !last,
  });
}

/**
 * Submits the form. Shown on the last item.
 *
 * @attr data-visible Present while it applies: on the last item.
 * @attr data-hidden Present while it doesn't.
 * @attr data-disabled Present when it's disabled.
 * @attr {"Enter"} data-shortcut `Enter`, its key, while it's shown and enabled.
 * @attr {"unanswered" | "answered" | "skipped"} data-status The current item's status.
 */
function QuestionnaireSubmit({
  children,
  className,
  disabled = false,
  render,
  size = "md",
  tabIndex,
  type = "submit",
  variant = "default",
  ...props
}: QuestionnaireNavigationProps) {
  const { activeItemStatus, last, total } = useQuestionnaireContext(
    "QuestionnaireSubmit"
  );

  return renderNavigation({
    disabled,
    props: {
      children: children ?? "Submit",
      className: cn(
        buttonVariants({ size, variant }),
        "cn-questionnaire-submit col-start-3 row-start-1 min-h-11 justify-self-end sm:min-h-0",
        className
      ),
      "data-size": size,
      "data-slot": "questionnaire-submit",
      "data-variant": variant,
      type,
      ...props,
    },
    render,
    shortcut: "Enter",
    status: activeItemStatus,
    tabIndex,
    visible: total > 0 && last,
  });
}

export {
  Questionnaire,
  QuestionnaireActions,
  QuestionnaireChoice,
  QuestionnaireChoiceDescription,
  QuestionnaireChoices,
  QuestionnaireDescription,
  QuestionnaireError,
  QuestionnaireInput,
  QuestionnaireItem,
  QuestionnaireNext,
  QuestionnairePrevious,
  QuestionnaireProgress,
  QuestionnaireSkip,
  QuestionnaireSubmit,
  QuestionnaireTitle,
};
