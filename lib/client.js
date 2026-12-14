window.__ModuleLoader__.load({
	id: "dsh-wakatime",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name2 in all)
    __defProp(target, name2, { get: all[name2], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/client/index.ts
var index_exports = {};
__export(index_exports, {
  apply: () => apply,
  inject: () => inject,
  name: () => name
});
module.exports = __toCommonJS(index_exports);
var import_dsh_client_ui_primitives2 = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/plugin-id.ts
var PLUGIN_ID = true ? "dsh-wakatime" : "dsh-wakatime";
var SHOW_SETTINGS_KEY = "dsh-wakatime:show-settings-section";

// src/client/settings-card.tsx
var import_react2 = require("react");
var import_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");

// src/client/styles.ts
var STYLE_ID = `${PLUGIN_ID}-styles`;
var COMPONENTS = [
  "/* ==================== Section \u5206\u7EC4 ==================== */",
  ".wk-section {",
  "  padding: 16px 0;",
  "}",
  ".wk-section-heading {",
  "  margin: 0 0 4px; font-size: 13px; font-weight: 600; line-height: 1.5;",
  "  color: var(--dsw-alias-label-primary);",
  "}",
  ".wk-section-fields {",
  "  display: flex; flex-direction: column;",
  "}",
  "",
  "/* ==================== \u5F00\u5173\u884C\uFF08\u5E03\u5C14\u5B57\u6BB5 + \u5728\u8BBE\u7F6E\u4E2D\u663E\u793A\uFF09 ==================== */",
  "/* \u5BF9\u9F50\u5B98\u65B9 web-search \u5361\u7247\u7684 feature/toggleRow/hint \u5F62\u72B6\u3002 */",
  ".wk-feature {",
  "  gap: 6px; display: grid;",
  "}",
  ".wk-toggle-row {",
  "  color: var(--dsw-alias-label-primary);",
  "  justify-content: space-between; align-items: flex-start; gap: 16px;",
  "  font-size: 13px; line-height: 1.5;",
  "  display: flex;",
  "}",
  ".wk-hint {",
  "  color: var(--dsw-alias-label-tertiary); margin: 0;",
  "  font-size: 12px; line-height: 1.5;",
  "}",
  "",
  "/* ==================== \u5019\u9009\u8F93\u5165\u6846\uFF08combobox\uFF09 ==================== */",
  "/* head/\u8F93\u5165\u6846/\u5FBD\u7AE0\u5BF9\u9F50\u5B98\u65B9 SettingsValueField \u7684\u89C2\u611F\uFF0813px label\u300136px \u8F93\u5165\u3001",
  "   pill \u5FBD\u7AE0\uFF09\uFF1B\u9762\u677F\u672C\u4F53\u662F\u5B98\u65B9 MenuSurface + MenuItemButton\uFF0C\u6837\u5F0F\u968F\u5BBF\u4E3B\u3002 */",
  ".wk-field {",
  "  display: flex; flex-direction: column; gap: 6px; padding: 12px 0;",
  "}",
  ".wk-combo-head { display: flex; align-items: center; gap: 8px; }",
  ".wk-combo-label {",
  "  flex: 1; min-width: 0; font-size: 13px; font-weight: 500; line-height: 1.5;",
  "  color: var(--dsw-alias-label-primary);",
  "}",
  ".wk-combo-badges { display: inline-flex; align-items: center; gap: 8px; }",
  ".wk-combo-badge {",
  "  white-space: nowrap; background: var(--dsw-alias-bg-module-platform);",
  "  color: var(--dsw-alias-label-secondary); border-radius: 999px;",
  "  padding: 1px 8px; font-size: 11px; font-weight: 500; line-height: 17px;",
  "}",
  ".wk-combo-reset {",
  "  font: inherit; font-size: 12px; color: var(--dsw-alias-label-secondary);",
  "  cursor: pointer; background: none; border: none; padding: 0;",
  "}",
  ".wk-combo-reset:hover:not(:disabled) { color: var(--dsw-alias-label-primary); }",
  ".wk-combo { position: relative; display: flex; align-items: center; gap: 4px; }",
  ".wk-combo-input {",
  "  flex: 1; min-width: 0; min-height: 36px; padding: 0 12px;",
  "  border: .5px solid var(--dsw-alias-border-l4); border-radius: 8px;",
  "  background: var(--dsw-alias-bg-layer-3); color: var(--dsw-alias-label-primary);",
  "  font: inherit; font-size: 13px; line-height: 1.5; box-sizing: border-box;",
  "}",
  ".wk-combo-input:focus-visible {",
  "  outline: none; border-color: var(--dsw-alias-state-business-primary);",
  "}",
  ".wk-combo-input:disabled { color: var(--dsw-alias-label-tertiary); cursor: default; }",
  ".wk-combo-btn {",
  "  width: 24px; height: 24px; flex: none; padding: 0;",
  "  display: inline-flex; align-items: center; justify-content: center;",
  "  background: none; border: none; border-radius: 6px; cursor: pointer;",
  "  color: var(--dsw-alias-label-tertiary);",
  "}",
  ".wk-combo-btn:hover:not(:disabled) { color: var(--dsw-alias-label-secondary); }",
  ".wk-combo-btn:disabled { opacity: .4; cursor: default; }",
  ".wk-combo-list {",
  "  position: absolute; top: calc(100% + 4px); left: 0; right: 0; z-index: 40;",
  "  max-height: 260px; overflow-y: auto; display: flex; flex-direction: column;",
  "}",
  ".wk-combo-item {",
  "  display: flex; align-items: center; justify-content: space-between; gap: 12px;",
  "  min-width: 0; flex: 1;",
  "}",
  ".wk-combo-itemLabel { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }",
  ".wk-combo-status {",
  "  margin: 0; padding: 8px 12px; font-size: 12px;",
  "  color: var(--dsw-alias-label-tertiary);",
  "}"
].join("\n");
function injectStyles() {
  if (typeof document === "undefined") return () => void 0;
  if (document.querySelector(`style[data-plugin-css="${STYLE_ID}"]`) !== null) {
    return () => void 0;
  }
  const tag = document.createElement("style");
  tag.dataset.plugin = PLUGIN_ID;
  tag.dataset.pluginCss = STYLE_ID;
  tag.textContent = COMPONENTS;
  document.head.appendChild(tag);
  return () => {
    tag.remove();
  };
}

// src/client/strings.ts
var zh = {
  /** 分组标题 */
  sections: {
    api: "API",
    tracking: "\u8FFD\u8E2A",
    cacheDebug: "\u7F13\u5B58\u4E0E\u8C03\u8BD5",
    display: "\u663E\u793A\u8BBE\u7F6E"
  },
  /** 字段 label / hint（key 与 settings 命名空间字段一致） */
  fields: {
    api_key: { label: "API Key", hint: "WakaTime \u5BC6\u94A5\uFF1B\u7559\u7A7A\u65F6\u56DE\u9000\u73AF\u5883\u53D8\u91CF\u4E0E ~/.wakatime.cfg" },
    api_url: { label: "API URL", hint: "\u81EA\u6258\u7BA1\u7AEF\u70B9\uFF1B\u7559\u7A7A\u4F7F\u7528\u5B98\u65B9 wakatime.com" },
    proxy_url: {
      label: "\u4EE3\u7406\u5730\u5740",
      hint: "http://host:port\uFF1B\u7559\u7A7A\u4F9D\u6B21\u56DE\u9000 HTTPS_PROXY \u73AF\u5883\u53D8\u91CF\u4E0E ~/.wakatime.cfg \u7684 proxy\u3002\u586B none \u5F3A\u5236\u76F4\u8FDE"
    },
    no_proxy: { label: "\u4E0D\u8D70\u4EE3\u7406\u7684\u5730\u5740", hint: "\u9017\u53F7\u5206\u9694\uFF1B\u7559\u7A7A\u6CBF\u7528 NO_PROXY \u73AF\u5883\u53D8\u91CF\u3002\u5982 wakatime.com \u8868\u793A\u8BE5\u57DF\u540D\u76F4\u8FDE" },
    heartbeat_interval_ms: { label: "\u5FC3\u8DF3\u95F4\u9694\uFF08\u6BEB\u79D2\uFF09", hint: "60000\u2013300000\uFF1B\u6279\u91CF\u53D1\u9001\u7684\u8282\u62CD" },
    include_tool_calls: { label: "\u8FFD\u8E2A\u5DE5\u5177\u8C03\u7528", hint: "\u8BB0\u5F55\u6587\u4EF6\u8BFB\u5199\u3001\u547D\u4EE4\u6267\u884C\u7B49\u5DE5\u5177\u8C03\u7528" },
    include_user_messages: { label: "\u8FFD\u8E2A\u7528\u6237\u6D88\u606F", hint: "\u8BB0\u5F55\u7528\u6237\u6D88\u606F\uFF08\u589E\u52A0\u5FC3\u8DF3\u91CF\uFF09" },
    include_assistant_messages: { label: "\u8FFD\u8E2A AI \u6D88\u606F", hint: "\u8BB0\u5F55 AI \u56DE\u590D\uFF08\u589E\u52A0\u5FC3\u8DF3\u91CF\uFF09" },
    project_name: { label: "\u9879\u76EE\u540D\u79F0", hint: "\u8986\u76D6\u81EA\u52A8\u68C0\u6D4B\u7684\u9879\u76EE\u540D" },
    language: { label: "\u8BED\u8A00", hint: "\u8986\u76D6\u81EA\u52A8\u68C0\u6D4B\u7684\u8BED\u8A00" },
    app_entity: { label: "\u7EC8\u7AEF\u5E94\u7528\u540D", hint: "\u547D\u4EE4\u6267\u884C\u7C7B\u5FC3\u8DF3\u7684 entity\uFF08\u5E94\u7528\u540D\uFF0C\u4E0D\u662F\u547D\u4EE4\u884C\uFF09\uFF1B\u7559\u7A7A\u6309 Terminal \u4E0A\u62A5" },
    cache_heartbeats: { label: "\u7F13\u5B58\u5931\u8D25\u5FC3\u8DF3", hint: "\u7F51\u7EDC\u5931\u8D25\u65F6\u843D\u76D8\uFF0C\u6062\u590D\u540E\u91CD\u53D1" },
    cache_limit: { label: "\u7F13\u5B58\u4E0A\u9650", hint: "10\u20131000\uFF1B\u6700\u591A\u7F13\u5B58\u7684\u6761\u6570" },
    debug: { label: "\u8C03\u8BD5\u6A21\u5F0F", hint: "\u8F93\u51FA\u8BE6\u7EC6\u65E5\u5FD7\u5230 DSH \u63A7\u5236\u53F0" }
  },
  /** 固定 chrome 文案 */
  overridden: "\u5DF2\u8986\u76D6",
  reset: "\u6062\u590D\u9ED8\u8BA4",
  configured: "\u5DF2\u914D\u7F6E",
  notConfigured: "\u672A\u914D\u7F6E",
  // 0.2.1 起 dsh-client-ui-settings 移除了 memory 持久化模式（ConfigFormSnapshot
  // 不再有 mode 字段），旧括注「（内存模式）」是错的。不可写的真因是宿主判定
  // 文档不可写（view.writable === false）。
  readOnlyNote: "\u672C\u90E8\u7F72\u7684\u8BBE\u7F6E\u4E3A\u53EA\u8BFB\u3002",
  /** 命名空间未被宿主服务（插件未加载）时官方外框的替代文案 */
  unavailable: "\u8BE5\u63D2\u4EF6\u5F53\u524D\u672A\u52A0\u8F7D\uFF0C\u6682\u65F6\u65E0\u6CD5\u914D\u7F6E\u3002",
  /** 保存失败：官方统一文案——Host 未受理时草稿原样保留 */
  saveFailed: "\u672C\u90E8\u7F72\u6CA1\u6709\u63A5\u53D7\u8FD9\u4E9B\u503C\uFF0C\u5DF2\u4FDD\u7559\u4F9B\u4F60\u4FEE\u6539\u3002",
  save: "\u4FDD\u5B58",
  saving: "\u4FDD\u5B58\u4E2D\u2026",
  /** 「在设置中显示」开关文案（仅详情页显示） */
  showInSettings: "\u5728\u8BBE\u7F6E\u4E2D\u663E\u793A",
  showInSettingsHint: "\u5728\u8BBE\u7F6E\u5BF9\u8BDD\u6846\u4E2D\u663E\u793A\u672C\u63D2\u4EF6\u7684\u8BBE\u7F6E\u9875\uFF08\u5237\u65B0\u9875\u9762\u540E\u751F\u6548\uFF09",
  /** 数值越界校验（{min}/{max} 占位符） */
  invalidRange: "\u8BF7\u586B {min}\u2013{max} \u7684\u6574\u6570\uFF1B\u7559\u7A7A\u8868\u793A\u4F7F\u7528\u9ED8\u8BA4\u503C\u3002",
  /** 候选输入框（combobox）：下拉钮无障碍名 + 面板状态文案 */
  comboAria: "\u663E\u793A\u5019\u9009\u5217\u8868",
  comboEmpty: "\u6682\u65E0\u5019\u9009\u8BED\u8A00\uFF08\u53EF\u76F4\u63A5\u8F93\u5165\u4EFB\u610F\u503C\uFF09\u3002",
  comboNoMatch: "\u65E0\u5339\u914D\u7684\u5019\u9009\uFF08\u53EF\u76F4\u63A5\u8F93\u5165\u4EFB\u610F\u503C\uFF09\u3002"
};
var en = {
  sections: {
    api: "API",
    tracking: "Tracking",
    cacheDebug: "Cache & Debug",
    display: "Display"
  },
  fields: {
    api_key: { label: "API Key", hint: "WakaTime API key; falls back to env vars and ~/.wakatime.cfg when empty" },
    api_url: { label: "API URL", hint: "Self-hosted endpoint; leave empty for official wakatime.com" },
    proxy_url: {
      label: "Proxy URL",
      hint: "http://host:port; empty falls back to the HTTPS_PROXY env var, then proxy in ~/.wakatime.cfg. Use none to force a direct connection"
    },
    no_proxy: { label: "No-proxy hosts", hint: "Comma separated; empty inherits NO_PROXY. e.g. wakatime.com connects directly" },
    heartbeat_interval_ms: { label: "Heartbeat interval (ms)", hint: "60000\u2013300000; cadence for batched sends" },
    include_tool_calls: { label: "Track tool calls", hint: "Log tool calls such as file reads/writes and command execution" },
    include_user_messages: { label: "Track user messages", hint: "Log user messages (increases heartbeat volume)" },
    include_assistant_messages: { label: "Track AI messages", hint: "Log AI replies (increases heartbeat volume)" },
    project_name: { label: "Project name", hint: "Override the auto-detected project name" },
    language: { label: "Language", hint: "Override the auto-detected language" },
    app_entity: { label: "Terminal app name", hint: 'entity for command heartbeats (an app name, not the command line); blank sends "Terminal"' },
    cache_heartbeats: { label: "Cache failed heartbeats", hint: "Persist on network failure and resend after recovery" },
    cache_limit: { label: "Cache limit", hint: "10\u20131000; maximum number of cached entries" },
    debug: { label: "Debug mode", hint: "Log verbose output to the DSH console" }
  },
  overridden: "Overridden",
  reset: "Reset to default",
  configured: "Configured",
  notConfigured: "Not configured",
  readOnlyNote: "This deployment stores settings read-only.",
  unavailable: "This plugin is not loaded, so it cannot be configured right now.",
  saveFailed: "The deployment did not accept these values; they were left for you to correct.",
  save: "Save",
  saving: "Saving\u2026",
  showInSettings: "Show in settings",
  showInSettingsHint: "Show this plugin's settings page in the settings dialog (refresh to take effect)",
  invalidRange: "Enter an integer from {min} to {max}, or leave blank to use the default.",
  comboAria: "Show options",
  comboEmpty: "No languages available (any value can be typed in).",
  comboNoMatch: "No matching options (any value can be typed in)."
};
var wkDicts = { zh, en };
function normalizeLocale(localeId) {
  if (localeId === "en") return "en";
  if (localeId?.startsWith("zh")) return "zh";
  return "zh";
}
function dictFor(localeId) {
  return wkDicts[normalizeLocale(localeId)];
}
function format(template, params) {
  return template.replace(
    /\{(\w+)\}/g,
    (_, key) => key in params ? String(params[key]) : `{${key}}`
  );
}

// src/client/useWkT.ts
var import_react = require("react");
var noopSubscribe = () => () => {
};
function useWkT(locale) {
  const subscribe = (0, import_react.useCallback)(
    (onStoreChange) => locale === void 0 ? noopSubscribe() : locale.subscribe(onStoreChange),
    [locale]
  );
  const getActive = (0, import_react.useCallback)(() => locale === void 0 ? "zh" : locale.getSnapshot().active, [locale]);
  const active = (0, import_react.useSyncExternalStore)(subscribe, getActive);
  const lang = normalizeLocale(active);
  return { lang, t: dictFor(active) };
}

// src/client/settings-card.tsx
var import_jsx_runtime = require("react/jsx-runtime");
var WAKATIME_FIELDS = [
  // —— API ——
  { key: "api_key", kind: "secret", section: "api" },
  { key: "api_url", kind: "text", section: "api" },
  // 代理放在 API 分组：它是"怎么连到 WakaTime"的一部分，不是追踪行为。
  { key: "proxy_url", kind: "text", section: "api" },
  { key: "no_proxy", kind: "text", section: "api" },
  // —— 追踪 ——
  { key: "heartbeat_interval_ms", kind: "number", section: "tracking", min: 6e4, max: 3e5 },
  { key: "include_tool_calls", kind: "boolean", section: "tracking" },
  { key: "include_user_messages", kind: "boolean", section: "tracking" },
  { key: "include_assistant_messages", kind: "boolean", section: "tracking" },
  { key: "project_name", kind: "text", section: "tracking" },
  { key: "language", kind: "combo", section: "tracking" },
  // 应用名是自由文本：候选值无意义（它就是要表达「这是哪个应用」），且留空有
  // 明确的服务端默认（Terminal），不必做成 combobox。
  { key: "app_entity", kind: "text", section: "tracking" },
  // —— 缓存与调试 ——
  { key: "cache_heartbeats", kind: "boolean", section: "cacheDebug" },
  { key: "cache_limit", kind: "number", section: "cacheDebug", min: 10, max: 1e3 },
  { key: "debug", kind: "boolean", section: "cacheDebug" }
];
var SECTIONS = ["api", "tracking", "cacheDebug"];
function ToggleRow({ def, state, disabled, t, onToggle }) {
  const copy = t.fields[def.key];
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "wk-feature", children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "wk-toggle-row", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copy.label }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        import_dsh_client_ui_primitives.Switch,
        {
          checked: state.text === "true",
          label: copy.label,
          disabled,
          onChange: onToggle
        }
      )
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "wk-hint", children: copy.hint })
  ] });
}
function ShowInSectionToggle({ t }) {
  const [showSettings, setShowSettings] = (0, import_react2.useState)(() => {
    if (typeof localStorage === "undefined") return false;
    return localStorage.getItem(SHOW_SETTINGS_KEY) === "true";
  });
  const toggle = () => {
    const next = !showSettings;
    setShowSettings(next);
    if (typeof localStorage !== "undefined") {
      if (next) localStorage.setItem(SHOW_SETTINGS_KEY, "true");
      else localStorage.removeItem(SHOW_SETTINGS_KEY);
    }
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "wk-section", "aria-label": t.sections.display, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { className: "wk-section-heading", children: t.sections.display }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "wk-feature", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "wk-toggle-row", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: t.showInSettings }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.Switch, { checked: showSettings, label: t.showInSettings, onChange: toggle })
      ] }),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "wk-hint", children: t.showInSettingsHint })
    ] })
  ] });
}
var LANGUAGE_OPTIONS = [
  "TypeScript",
  "JavaScript",
  "Python",
  "Go",
  "Rust",
  "Java",
  "C",
  "C++",
  "C#",
  "Objective-C",
  "PHP",
  "Ruby",
  "Swift",
  "Kotlin",
  "Scala",
  "Dart",
  "Elixir",
  "Haskell",
  "Lua",
  "Perl",
  "R",
  "Clojure",
  "Zig",
  "Vue",
  "Svelte",
  "HTML",
  "CSS",
  "SCSS",
  "Shell",
  "PowerShell",
  "SQL",
  "JSON",
  "YAML",
  "TOML",
  "Markdown",
  "Docker",
  "Nix",
  "Solidity",
  "Erlang",
  "OCaml",
  "F#"
];
function ComboboxField({ id, label, hint, state, disabled, t, options, onEdit, onReset }) {
  const [open, setOpen] = (0, import_react2.useState)(false);
  const rootRef = (0, import_react2.useRef)(null);
  (0, import_react2.useEffect)(() => {
    if (!open) return;
    const onDown = (event) => {
      if (!rootRef.current?.contains(event.target)) setOpen(false);
    };
    const onKey = (event) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const toggle = () => {
    setOpen((prev) => !prev);
  };
  const needle = state.text.trim().toLowerCase();
  const visible = needle === "" ? options : options.filter((option) => option.toLowerCase().includes(needle));
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "wk-field", ref: rootRef, children: [
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "wk-combo-head", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", { className: "wk-combo-label", htmlFor: id, children: label }),
      state.overridden ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "wk-combo-badges", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "wk-combo-badge", children: t.overridden }),
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "wk-combo-reset", disabled, onClick: onReset, children: t.reset })
      ] }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { className: "wk-combo", children: [
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        "input",
        {
          id,
          className: "wk-combo-input",
          type: "text",
          role: "combobox",
          "aria-expanded": open,
          "aria-autocomplete": "list",
          value: state.text,
          disabled,
          onChange: (event) => onEdit(event.target.value)
        }
      ),
      /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", { type: "button", className: "wk-combo-btn", "aria-label": t.comboAria, disabled, onClick: toggle, children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.IconChevronDownOutlineRegular, { size: 14 }) }),
      open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.MenuSurface, { compact: true, className: "wk-combo-list", children: visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "wk-combo-status", children: needle === "" ? t.comboEmpty : t.comboNoMatch }) : visible.map((option) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.MenuItemButton, { onSelect: () => {
        onEdit(option);
        setOpen(false);
      }, children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { className: "wk-combo-item", children: [
        /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "wk-combo-itemLabel", children: option }),
        option === state.text ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_dsh_client_ui_primitives.IconCheckOutlineRegular, { size: 14 }) : null
      ] }) }, option)) }) : null
    ] }),
    /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { className: "wk-hint", children: hint })
  ] });
}
function WakaTimeCard(props) {
  (0, import_react2.useEffect)(() => injectStyles(), []);
  const { t } = useWkT(props.locale);
  const projection = props.useWkCard((value) => value);
  const { shell, fields, configured } = projection;
  const disabled = !shell.writable || shell.saving;
  const invalidLabelFor = (def) => format(t.invalidRange, { min: def.min ?? "", max: def.max ?? "" });
  const renderField = (def) => {
    const copy = t.fields[def.key];
    const state = fields[def.key];
    const id = `plugin-config-wakatime-${def.key}`;
    if (def.kind === "secret") {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        import_dsh_client_ui_primitives.SettingsSecretField,
        {
          id,
          label: copy.label,
          hint: copy.hint,
          text: state.text,
          configured,
          stateLabel: configured ? t.configured : t.notConfigured,
          disabled,
          onEdit: (text) => props.edit(def.key, text)
        },
        def.key
      );
    }
    if (def.kind === "boolean") {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        ToggleRow,
        {
          def,
          state,
          disabled,
          t,
          onToggle: (next) => props.edit(def.key, next ? "true" : "false")
        },
        def.key
      );
    }
    if (def.kind === "combo") {
      return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
        ComboboxField,
        {
          id,
          label: copy.label,
          hint: copy.hint,
          state,
          disabled,
          t,
          options: LANGUAGE_OPTIONS,
          onEdit: (text) => props.edit(def.key, text),
          onReset: () => props.resetField(def.key)
        },
        def.key
      );
    }
    return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(
      import_dsh_client_ui_primitives.SettingsValueField,
      {
        id,
        label: copy.label,
        hint: copy.hint,
        ...state,
        numeric: def.kind === "number",
        overriddenLabel: t.overridden,
        resetLabel: t.reset,
        invalidLabel: invalidLabelFor(def),
        disabled,
        onEdit: (text) => props.edit(def.key, text),
        onReset: () => props.resetField(def.key)
      },
      def.key
    );
  };
  return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(
    import_dsh_client_ui_primitives.SettingsForm,
    {
      labels: {
        unavailable: t.unavailable,
        readOnly: t.readOnlyNote,
        saveFailed: t.saveFailed,
        save: t.save,
        saving: t.saving
      },
      state: shell,
      onSave: props.save,
      onDiscard: props.discard,
      children: [
        props.surface === "detail" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShowInSectionToggle, { t }) : null,
        SECTIONS.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { className: "wk-section", "aria-label": t.sections[section], children: [
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", { className: "wk-section-heading", children: t.sections[section] }),
          /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "wk-section-fields", children: WAKATIME_FIELDS.filter((def) => def.section === section).map(renderField) })
        ] }, section))
      ]
    }
  );
}

// src/client/field-specs.ts
function formatScalar(value) {
  return value === void 0 || value === null ? "" : String(value);
}
function textField(field) {
  return {
    field,
    format: formatScalar,
    parse: (text) => text.trim() === "" ? { kind: "clear" } : { kind: "set", value: text }
  };
}
function numberField(field, min, max) {
  return {
    field,
    format: formatScalar,
    parse: (text) => {
      const raw = text.trim();
      if (raw === "") return { kind: "clear" };
      if (!/^-?\d+$/.test(raw)) return void 0;
      const value = Number(raw);
      if (min !== void 0 && value < min) return void 0;
      if (max !== void 0 && value > max) return void 0;
      return { kind: "set", value };
    }
  };
}
function booleanField(field) {
  return {
    field,
    format: (value) => value === true || value === "true" ? "true" : "false",
    parse: (text) => text === "true" ? { kind: "set", value: true } : text === "false" ? { kind: "set", value: false } : void 0
  };
}

// src/client/mirror.ts
var SETTINGS_NAMESPACE_CANDIDATES = [PLUGIN_ID, "wakatime"];
function secretSlotSet(snapshot, ns, key) {
  const candidates = typeof ns === "string" ? [ns] : ns;
  const rows = snapshot?.view?.namespaces;
  if (rows === void 0) return false;
  for (const candidate of candidates) {
    const row = rows.find((found) => found.ns === candidate);
    if (row !== void 0) {
      return row.secrets?.some((slot) => slot.path.length === 1 && slot.path[0] === key && slot.set) ?? false;
    }
  }
  return false;
}

// src/client/index.ts
var name = PLUGIN_ID;
var SECTION_LABELS = {
  zh: "WakaTime",
  en: "WakaTime"
};
var SETTINGS_SECTION_ID = PLUGIN_ID;
var ENTRY_ID = PLUGIN_ID;
var BUNDLE_PACKAGE_NAME = PLUGIN_ID;
function describeFaceOf(forms) {
  if (forms === void 0 || typeof forms.describe !== "function") return void 0;
  try {
    const face = forms.describe();
    if (face === void 0 || typeof face.getSnapshot !== "function" || typeof face.subscribe !== "function") return void 0;
    return face;
  } catch {
    return void 0;
  }
}
function specsOf() {
  return WAKATIME_FIELDS.filter((def) => def.kind !== "secret").map((def) => {
    if (def.kind === "boolean") return booleanField(def.key);
    if (def.kind === "number") return numberField(def.key, def.min, def.max);
    return textField(def.key);
  });
}
var WkCardController = class {
  model;
  store;
  mirror;
  offMirror;
  constructor(scope, mirror) {
    this.mirror = mirror;
    const secrets = [{
      field: "api_key",
      write: (text) => scope.mutate([{ op: "set", path: ["api_key"], value: text }])
    }];
    this.model = new import_dsh_client_ui_primitives2.SettingsFormModel(scope, specsOf(), secrets);
    this.store = this.model.bind(() => this.projection());
    void (async () => {
      try {
        await mirror?.ensure?.();
      } catch {
      }
      this.publish();
    })();
    this.offMirror = mirror?.subscribe(() => this.publish());
  }
  /** 当前投影：壳状态 + 每字段草稿状态 + 密钥配置状态。 */
  projection() {
    const fields = {};
    for (const def of WAKATIME_FIELDS) fields[def.key] = this.model.field(def.key);
    return {
      shell: this.model.shell(),
      fields,
      configured: secretSlotSet(this.mirror?.getSnapshot(), SETTINGS_NAMESPACE_CANDIDATES, "api_key")
    };
  }
  /** 镜像驱动的变更不经过 model，发布要手动补一次。 */
  publish() {
    this.store.set(this.projection());
  }
  /** 槽位注册的 inject 面：hooks（宿主包装成 useWkCard）+ 表单动作 + 表面标记。 */
  inject(surface, locale) {
    const actions = this.model.actions();
    return {
      hooks: { wkCard: this.store },
      edit: actions.edit,
      resetField: actions.resetField,
      save: () => {
        void this.model.save();
      },
      discard: actions.discard,
      locale,
      surface
    };
  }
  dispose() {
    this.offMirror?.();
    this.model.dispose();
  }
};
var inject = ["slots", "locale", "configForms"];
function apply(ctx) {
  const slots = ctx.get("slots");
  if (slots === void 0) return;
  const locale = ctx.get("locale");
  const forms = ctx.get("configForms");
  if (forms === void 0 || typeof forms.get !== "function" || typeof forms.whileServed !== "function") return;
  const mirror = describeFaceOf(forms);
  const scope = forms.get(ENTRY_ID);
  const controller = new WkCardController(scope, mirror);
  ctx.effect(() => () => controller.dispose(), `${PLUGIN_ID}: card controller`);
  ctx.effect(
    () => forms.whileServed(
      [ENTRY_ID],
      () => slots.inject(
        "plugins.bundle.config",
        () => slots.register({
          name: "plugins.bundle.config",
          key: BUNDLE_PACKAGE_NAME,
          locale: PLUGIN_ID,
          inject: () => controller.inject("detail", locale)
        }, WakaTimeCard)
      )
    ),
    `${PLUGIN_ID}: plugins-page card`
  );
  if (typeof localStorage !== "undefined" && localStorage.getItem(SHOW_SETTINGS_KEY) === "true") {
    ctx.effect(
      () => forms.whileServed(
        [ENTRY_ID],
        () => slots.inject(
          "settings.section",
          () => slots.register({
            name: "settings.section",
            id: SETTINGS_SECTION_ID,
            order: 30,
            label: () => {
              const active = locale === void 0 ? "zh" : locale.getSnapshot().active;
              return active === "en" ? SECTION_LABELS.en : SECTION_LABELS.zh;
            },
            inject: () => controller.inject("settings", locale)
          }, WakaTimeCard)
        )
      ),
      `${PLUGIN_ID}: settings-section`
    );
  }
}

		return module.exports;
	}
});
