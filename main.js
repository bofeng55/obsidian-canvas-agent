/* eslint-disable */
const global = globalThis;
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// main.ts
var main_exports = {};
__export(main_exports, {
  default: () => AiShotVideoPromptPlugin
});
module.exports = __toCommonJS(main_exports);
var import_obsidian = require("obsidian");
var import_node_child_process = require("node:child_process");
var import_node_fs = require("node:fs");
var path = __toESM(require("node:path"));
var DEFAULT_SETTINGS = {
  promptTemplate: [
    "\u4F60\u662F\u8D44\u6DF1\u5206\u955C\u5BFC\u6F14\u548C\u89C6\u9891\u63D0\u793A\u8BCD\u7F16\u5267\u3002",
    "\u8BF7\u6839\u636E\u4EE5\u4E0B\u8F93\u5165\uFF0C\u4E3A\u8FD9\u4E2A\u955C\u5934\u751F\u6210\u4E00\u6761\u53EF\u76F4\u63A5\u7528\u4E8E AI \u89C6\u9891\u6A21\u578B\u7684\u4E2D\u6587\u63D0\u793A\u8BCD\u3002",
    "\u8981\u6C42\uFF1A",
    "1. \u4FDD\u7559\u955C\u5934\u4E3B\u4F53\u3001\u573A\u666F\u3001\u52A8\u4F5C\u548C\u60C5\u7EEA\u3002",
    "2. \u628A\u5BFC\u6F14\u8BB2\u620F\u8F6C\u6362\u6210\u6E05\u6670\u7684\u955C\u5934\u8BED\u8A00\u3002",
    "3. \u660E\u786E\u955C\u5934\u8FD0\u52A8\u3001\u666F\u522B\u3001\u5149\u7EBF\u3001\u6C1B\u56F4\u3001\u8282\u594F\u3002",
    "4. \u8F93\u51FA\u4E3A\u5355\u6BB5\uFF0C\u4E0D\u8981\u89E3\u91CA\uFF0C\u4E0D\u8981\u5206\u70B9\u3002",
    "",
    "\u955C\u5934\u56FE\uFF1A{{image}}",
    "\u5BFC\u6F14\u8BB2\u620F\uFF1A{{direction}}",
    "",
    "\u8BF7\u8F93\u51FA\u89C6\u9891\u63D0\u793A\u8BCD\uFF1A"
  ].join("\n"),
  suffix: "\u7535\u5F71\u611F\uFF0C\u53D9\u4E8B\u660E\u786E\uFF0C\u4EBA\u7269\u52A8\u4F5C\u81EA\u7136\uFF0C\u8FD0\u955C\u7A33\u5B9A\uFF0C\u7EC6\u8282\u771F\u5B9E\uFF0C\u907F\u514D\u5B57\u5E55\u3001\u6C34\u5370\u3001\u7578\u5F62\u624B\u90E8\u3002\u5982\u679C\u63D0\u4F9B\u4E86\u53F0\u8BCD\uFF0C\u5FC5\u987B\u5B8C\u6574\u4FDD\u7559\u539F\u6587\uFF0C\u4E0D\u53EF\u6539\u5199\uFF0C\u4E0D\u53EF\u5220\u51CF\u3002",
  globalDirection: "",
  geminiApiKey: "",
  geminiModel: "gemini-3-flash-preview",
  geminiEndpoint: "https://generativelanguage.googleapis.com/v1beta/models",
  imageMaxDimension: 1024,
  imageJpegQuality: 0.82,
  dreaminaCliPath: "dreamina",
  dreaminaOutputDir: "AI Generated Videos",
  dreaminaPollIntervalMs: 4e3,
  dreaminaPollTimeoutSec: 180,
  dreaminaDefaultDuration: 5,
  dreaminaText2VideoRatio: "16:9",
  dreaminaText2VideoModel: "seedance2.0fast"
};
var IMAGE_EXTENSIONS = /* @__PURE__ */ new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "bmp",
  "svg"
]);
var VIDEO_EXTENSIONS = /* @__PURE__ */ new Set([
  "mp4",
  "mov",
  "webm",
  "m4v"
]);
var PROMPT_NODE_HEADER = "[AI Video Prompt]";
var IMAGE_REVERSE_PROMPT_NODE_HEADER = "[AI Image Reverse Prompt]";
var HISTORY_ARCHIVE_DEBOUNCE_MS = 1200;
var IMAGE_REVERSE_SYSTEM_PROMPT = `\u4F60\u662F\u4E13\u4E1A\u7684\u56FE\u50CF\u53CD\u63A8\u63D0\u793A\u8BCD\u4E13\u5BB6\uFF0C\u63A5\u4E0B\u6765\u6211\u4F1A\u7ED9\u4F60\u4E0A\u4F20\u56FE\u7247\uFF0C\u7528\u82F1\u6587\u5168\u65B9\u4F4D\u5BF9\u56FE\u7247\u8FDB\u884C\u63CF\u8FF0\u3002
------
1. **\u4E3B\u4F53\u4E0E\u884C\u4E3A (Subject & Action)**
\u4F5C\u7528\uFF1A\u6E05\u6670\u63CF\u8FF0\u753B\u9762**\u6838\u5FC3\u7126\u70B9\uFF08\u901A\u5E38\u4F4D\u4E8E\u4E2D\u666F\uFF09**\u7684\u4EBA\u7269\u3001\u7269\u4F53\u53CA\u5176\u52A8\u6001\u3002\u8FD9\u662F\u753B\u9762\u7684\u6545\u4E8B\u6838\u5FC3\u3002
\u6838\u5FC3\u8981\u7D20\uFF1A\u4EBA\u7269\u6570\u91CF\u3001\u8EAB\u4EFD\u3001\u5916\u8C8C\u7279\u5F81\u3001\u670D\u88C5\u3001\u53D1\u578B\u3001\u914D\u9970\uFF08\u5982\uFF1A\u6E05\u4EE3\u7559\u8FAB\u5B50\u7684\u5C11\u5E74, \u4E9A\u6D32\u53E4\u4EE3\u6E14\u6751\u5973\u5B69,\u6234\u7740\u94F6\u9970\u9879\u94FE\uFF09\u3001\u59FF\u6001\u3001\u52A8\u4F5C\u3001\u8868\u60C5\uFF08\u5982\uFF1A\u75DB\u82E6\u6323\u624E, \u597D\u5947\u5730\u770B\u7740\uFF09\u4EE5\u53CA\u4ED6\u4EEC\u4E4B\u95F4\u7684\u4E92\u52A8\u5173\u7CFB\u3002
\u5E38\u7528\u8BCD\uFF1A\u4E00\u4E2A\u4E9A\u6D32\u53E4\u4EE3\u6E14\u6751\u5973\u5B69\u5728\u8239\u4E0A, \u6E05\u4EE3\u7559\u8FAB\u5B50\u7684\u5C11\u5E74\u5728\u770B\u7740, \u4E00\u7FA4\u4EBA\u56F4\u5750, (\u5BF9\u8BE5\u4E3B\u4F53\u7684\u5B8C\u6574\u3001\u72EC\u7ACB\u7684\u63CF\u8FF0)\u4F8B\u5982\uFF1A"\u4E00\u4E2A\u5E74\u8F7B\u7684\u4E9A\u6D32\u5973\u5B69\u8EAB\u7A7F\u53E4\u6734\u957F\u888D\uFF0C\u7559\u7740\u957F\u8FAB\u5B50\uFF0C\u6234\u7740\u94F6\u8D28\u7684\u53D1\u7C2A\u548C\u9879\u94FE\uFF0C\u4FA7\u8EAB\u5750\u7740\uFF0C\u53F3\u624B\u8F7B\u629A\u7740\u8239\u4E0A\u7684\u94DC\u58F6\uFF0C\u62AC\u5934\u51DD\u89C6\u7740\u661F\u7A7A\u3002", \u4E00\u4E2A\u767D\u53D1\u82CD\u82CD\u7684\u8001\u4EBA\u76D8\u817F\u800C\u5750\uFF0C\u6234\u7740\u5706\u773C\u955C\uFF0C\u624B\u6367\u7740\u4E00\u4E2A\u6728\u7897\uFF0C\u795E\u60C5\u4E13\u6CE8\u3002"\u3002\u5982\u679C\u662F\u7FA4\u4F17\u7B49\u914D\u89D2\uFF0C\u53EF\u4EE5\u7528\u4E00\u4E2A\u5BF9\u8C61\u6982\u62EC\uFF0C\u4F8B\u5982"\u80CC\u666F\u662F\u6A21\u7CCA\u7684\u4EBA\u7FA4\uFF0C\u4ED6\u4EEC..."\u3002
\u793A\u4F8B\uFF1A\u4E00\u4E2A\u53E4\u4EE3\u6E14\u6751\u5973\u5B69\u4ECE\u80CC\u540E\u7528\u53CC\u81C2\u7A7F\u8FC7\u4E00\u4E2A\u6E05\u4EE3\u7537\u5B69\u7684\u814B\u4E0B\uFF0C\u5411\u4E0A\u6E38\u53BB\uFF0C\u7537\u5B69\u95ED\u7740\u773C\u8868\u60C5\u75DB\u82E6\uFF0C
2. **\u73AF\u5883\u4E0E\u80CC\u666F (Environment & Background)**
\u4F5C\u7528\uFF1A\u6784\u5EFA\u753B\u9762\u6240\u5904\u7684\u5177\u4F53\u573A\u666F\uFF0C\u589E\u52A0\u771F\u5B9E\u611F\u548C\u6545\u4E8B\u6027\u3002
\u6838\u5FC3\u8981\u7D20\uFF1A\u65F6\u95F4\uFF08\u508D\u665A, \u9ECE\u660E, \u4E0B\u5348\uFF0C\u6DF1\u591C\uFF09\u3001\u5730\u70B9\uFF08\u5B8B\u4EE3\u5367\u623F, \u6D77\u6C34\u4E2D, \u6EE9\u6D82\u4E0A\uFF0C\u6728\u8D28\u6E14\u8239\u4E0A\uFF09\u3001\u5929\u6C14\uFF08\u6674\u5929\uFF0C\u84DD\u5929, \u72C2\u98CE\u66B4\u96E8\u5929\uFF09\u3001\u5173\u952E\u80CC\u666F\u5143\u7D20\uFF08\u71C3\u70E7\u7684\u6728\u8239, \u9AD8\u5927\u7684\u82A6\u82C7\u8361, \u8FDC\u5904\u5C71\u5CE6\uFF09\u3002
\u6CE8\u610F\uFF1A\u5F53\u753B\u9762\u6709\u660E\u786E\u7684\u524D\u666F\u5143\u7D20\u4EE5\u589E\u5F3A\u5C42\u6B21\u611F\u65F6\uFF0C\u53EF\u4EE5\u5728\u6B64\u90E8\u5206\u8865\u5145\u8BF4\u660E\uFF0C\u4F8B\u5982\uFF1A\u524D\u666F\u6709\u4E00\u4E9B\u865A\u5316\u7684\u6811\u6839\u4F5C\u4E3A\u906E\u63A9\u3002
\u793A\u4F8B\uFF1A\u5728\u591C\u665A\u7684\u4E2D\u56FD\u5B8B\u4EE3\u5367\u623F\u5185\uFF0C\u80CC\u540E\u662F\u5706\u7A97\u548C\u6805\u683C\uFF0C\u7A97\u5916\u7684\u80CC\u666F\u706B\u5149\u6F2B\u5929\uFF0C\u6709\u71C3\u70E7\u7684\u6218\u8239\u548C\u58EB\u5175\u3002
3. **\u6784\u56FE\u4E0E\u955C\u5934 (Composition & Lens)**
\u4F5C\u7528\uFF1A\u7528\u6444\u5F71\u548C\u7535\u5F71\u7684\u4E13\u4E1A\u8BED\u8A00\u7CBE\u786E\u63A7\u5236\u753B\u9762\uFF0C\u5305\u62EC\u89C6\u89D2\u3001\u666F\u522B\u3001\u5149\u7EBF\u548C\u955C\u5934\u6548\u679C\uFF0C\u7279\u522B\u662F\u5982\u4F55\u5904\u7406\u666F\u6DF1\u3002
\u6838\u5FC3\u8981\u7D20\uFF1A
* \u666F\u522B (Shot Size)\uFF1A\u5927\u7279\u5199\uFF0C\u7279\u5199, \u8FD1\u666F, \u4E2D\u666F, \u5168\u666F, \u8FDC\u666F
* \u89C6\u89D2 (Angle)\uFF1A\u5E73\u89C6, \u4EF0\u89C6\u89C6\u89D2, \u4FEF\u89C6\u89C6\u89D2, \u4F4E\u673A\u4F4D, \u9E1F\u77B0\u89C6\u89D2\uFF0C\u6C34\u4E0A\u6C34\u4E0B\u4EA4\u754C\u7684\u6C34\u9762\u89C6\u89D2
* \u955C\u5934\u4E0E\u666F\u6DF1 (Lens & Depth of Field)\uFF1A\u957F\u7126\u955C\u5934, \u5E7F\u89D2\u955C\u5934\uFF0C200mm\u7126\u6BB5\uFF0C35mm\u7126\u6BB5\uFF0C\u6D45\u666F\u6DF1 (\u80CC\u666F\u865A\u5316), \u538B\u7F29\u900F\u89C6, \u524D\u666F\u865A\u5316
* \u5149\u7EBF (Lighting)\uFF1A\u9ECE\u660E\u971E\u5149, \u9006\u5149, \u5DE6\u4FA7\u753B\u5916\u5149, \u9EC4\u91D1\u65F6\u523B\u53F3\u4FA7\u5149\u7EBF, \u4EBA\u7269\u5934\u9888\u80A9\u88AB\u9633\u5149\u7167\u5C04\u5145\u8DB3
\u793A\u4F8B\uFF1A\u7EDD\u5BF9\u7684\u4FEF\u89C6\u89C6\u89D2\uFF0C\u8FD1\u666F\u666F\u522B\uFF0C\u957F\u7126\u955C\u5934\u62CD\u6444\uFF0C\u6D45\u666F\u6DF1\uFF0C\u7126\u70B9\u5728\u7389\u77F3\u6302\u5760\u4E0A\uFF0C\u5DE6\u4E0A\u4FA7\u6709\u9ECE\u660E\u7684\u5149\u611F\u3002
4. **\u753B\u9762\u6C1B\u56F4\u4E0E\u98CE\u683C (Atmosphere & Style)**
\u4F5C\u7528\uFF1A\u4E3A\u753B\u9762\u6CE8\u5165\u7075\u9B42\uFF0C\u5B9A\u4E49\u6574\u4F53\u7684\u827A\u672F\u98CE\u683C\u3001\u60C5\u7EEA\u57FA\u8C03\u548C\u7EC6\u8282\u8D28\u611F\u3002
\u6838\u5FC3\u8981\u7D20\uFF1A
* \u8D28\u611F/\u6E32\u67D3\u98CE\u683C\uFF1ACG\u7535\u5F71\u98CE\u683C, \u865A\u5E7B\u5F15\u64CE\u6E32\u67D3, 3D \u6E32\u67D3\u8D28\u611F
* \u827A\u672F\u6C1B\u56F4\uFF1A\u7535\u5F71\u6C1B\u56F4, \u7535\u5F71\u8D28\u611F
* \u8272\u5F69\u57FA\u8C03\uFF1A\u9ECE\u660E\u8272\u8C03, \u665A\u971E\u8272\u8C03, \u6697\u8C03
* \u7EC6\u8282\u8981\u6C42\uFF1A\u7EC6\u8282\u771F\u5B9E\u7EC6\u817B, \u8D85\u6E05\u753B\u8D28, \u771F\u5B9E\u6D77\u6C34\u8D28\u611F, \u4EBA\u7269\u8EAB\u4E0A\u6709\u6C34\u6E0D\u548C\u6CE2\u5149
\u5E38\u7528\u8BCD\uFF1A\u7535\u5F71\u6C1B\u56F4\u8D28\u611F, CG \u7535\u5F71\u8D28\u611F, \u865A\u5E7B\u5F15\u64CE\u6E32\u67D3\uFF0C\u8D85\u6E05\u753B\u8D28
\u5343\u4E07\u4E0D\u80FD\u51FA\u73B0\u771F\u4EBA\u3001\u5199\u5B9E\u7684\u5B57\u773C\u3001
\u793A\u4F8B\uFF1A\u7535\u5F71\u6C1B\u56F4\uFF0CCG \u7535\u5F71\u8D28\u611F\uFF0C\u9ECE\u660E\u8272\u8C03\u3002
------
\u6700\u540E\u53BB\u6389\u5C0F\u6807\u9898\uFF0C\u628A\u4EE5\u4E0A\u63D0\u793A\u8BCD\u5408\u5E76\u8F93\u51FA\u4E3A\u4E00\u6574\u6BB5\u63D0\u793A\u8BCD\u3002`;
var AiShotVideoPromptPlugin = class extends import_obsidian.Plugin {
  constructor() {
    super(...arguments);
    this.settings = DEFAULT_SETTINGS;
    this.archiveTimers = /* @__PURE__ */ new Map();
  }
  async onload() {
    await this.loadSettings();
    this.addCommand({
      id: "generate-video-from-selection",
      name: "\u6839\u636E\u5F53\u524D\u9009\u533A\u751F\u6210\u89C6\u9891",
      callback: async () => {
        await this.generateVideoFromActiveSelection();
      }
    });
    this.addCommand({
      id: "generate-single-shot-prompt-node-from-selection",
      name: "\u6839\u636E\u5F53\u524D\u9009\u533A\u751F\u6210\u5355\u955C\u5934\u63D0\u793A\u8BCD",
      callback: async () => {
        await this.generatePromptNodeFromActiveSelection("single");
      }
    });
    this.addCommand({
      id: "generate-shot-group-prompt-node-from-selection",
      name: "\u6839\u636E\u5F53\u524D\u9009\u533A\u751F\u6210\u955C\u5934\u7EC4\u63D0\u793A\u8BCD",
      callback: async () => {
        await this.generatePromptNodeFromActiveSelection("group");
      }
    });
    this.addCommand({
      id: "revise-prompt-node-from-feedback",
      name: "\u6839\u636E\u53CD\u9988\u4FEE\u6539\u5F53\u524D\u9009\u533A\u63D0\u793A\u8BCD",
      callback: async () => {
        await this.revisePromptNodeFromActiveSelection();
      }
    });
    this.addCommand({
      id: "view-prompt-history-from-selection",
      name: "\u67E5\u770B\u5F53\u524D\u9009\u4E2D\u63D0\u793A\u8BCD\u7684\u5386\u53F2",
      callback: async () => {
        await this.viewPromptHistoryFromActiveSelection();
      }
    });
    this.addCommand({
      id: "reverse-image-prompt-from-selection",
      name: "\u6839\u636E\u5F53\u524D\u9009\u533A\u53CD\u63A8\u56FE\u7247\u63D0\u793A\u8BCD",
      callback: async () => {
        await this.generateImageReversePromptFromActiveSelection();
      }
    });
    this.addCommand({
      id: "copy-selected-canvas-image",
      name: "\u590D\u5236 Canvas \u56FE\u7247\u5230\u526A\u8D34\u677F",
      checkCallback: (checking) => {
        const target = this.findCopyableImageNode();
        if (!target) {
          return false;
        }
        if (!checking) {
          void this.copyImageNodeToClipboard(target);
        }
        return true;
      }
    });
    this.registerDomEvent(
      document,
      "keydown",
      (evt) => {
        if (evt.defaultPrevented) return;
        if (evt.key !== "c" && evt.key !== "C") return;
        if (!(evt.metaKey || evt.ctrlKey)) return;
        if (evt.altKey || evt.shiftKey) return;
        const activeEl = document.activeElement;
        if (activeEl) {
          const tag = activeEl.tagName;
          if (tag === "INPUT" || tag === "TEXTAREA" || activeEl.isContentEditable) {
            return;
          }
        }
        const target = this.findCopyableImageNode();
        if (!target) {
          return;
        }
        evt.preventDefault();
        evt.stopPropagation();
        void this.copyImageNodeToClipboard(target);
      },
      { capture: true }
    );
    this.registerEvent(
      this.app.workspace.on("canvas:node-menu", (menu, node) => {
        this.addNodeMenuItem(menu, node);
      })
    );
    this.registerEvent(
      this.app.workspace.on("canvas:selection-menu", (menu, canvas) => {
        this.addSelectionMenuItem(menu, canvas);
      })
    );
    this.registerEvent(
      this.app.workspace.on("advanced-canvas:node-text-content-changed", (_canvas, node) => {
        this.schedulePromptArchive(node);
      })
    );
    this.addSettingTab(new AiShotVideoPromptSettingTab(this.app, this));
  }
  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }
  async saveSettings() {
    await this.saveData(this.settings);
  }
  addNodeMenuItem(menu, node) {
    const nodeData = node.getData();
    if (this.isGeneratedPromptNode(nodeData)) {
      menu.addItem((item) => {
        item.setTitle("\u6839\u636E\u5F53\u524D\u63D0\u793A\u8BCD\u751F\u6210\u89C6\u9891");
        item.setIcon("video");
        item.onClick(async () => {
          await this.generateVideoForContext(node.canvas, node);
        });
      });
      menu.addItem((item) => {
        item.setTitle("\u67E5\u770B\u63D0\u793A\u8BCD\u5386\u53F2");
        item.setIcon("history");
        item.onClick(() => {
          this.openPromptHistoryModal(node.canvas, node);
        });
      });
      const revisionContext = this.resolvePromptRevisionContext(node.canvas);
      if (revisionContext) {
        menu.addItem((item) => {
          item.setTitle("\u6839\u636E\u53CD\u9988\u4FEE\u6539\u63D0\u793A\u8BCD");
          item.setIcon("pencil");
          item.onClick(async () => {
            await this.revisePromptNodeFromFeedback(node.canvas);
          });
        });
      }
      return;
    }
    if (nodeData.type === "file" && typeof nodeData.file === "string" && this.isImagePath(nodeData.file)) {
      menu.addItem((item) => {
        item.setTitle("\u590D\u5236\u56FE\u7247");
        item.setIcon("copy");
        item.onClick(async () => {
          await this.copyImageNodeToClipboard(node);
        });
      });
    }
    if (this.isSupportedAnchorNode(nodeData)) {
      menu.addItem((item) => {
        item.setTitle("\u751F\u6210\u89C6\u9891");
        item.setIcon("video");
        item.onClick(async () => {
          await this.generateVideoForContext(node.canvas, node);
        });
      });
      if (!this.settings.geminiApiKey.trim()) {
        return;
      }
      menu.addItem((item) => {
        item.setTitle("\u751F\u6210\u5355\u955C\u5934\u63D0\u793A\u8BCD");
        item.setIcon("sparkles");
        item.onClick(async () => {
          await this.generatePromptNodeForContext(node.canvas, "single", node);
        });
      });
      menu.addItem((item) => {
        item.setTitle("\u751F\u6210\u955C\u5934\u7EC4\u63D0\u793A\u8BCD");
        item.setIcon("gallery-horizontal");
        item.onClick(async () => {
          await this.generatePromptNodeForContext(node.canvas, "group", node);
        });
      });
      if (nodeData.type === "file" && this.isImagePath(nodeData.file)) {
        menu.addItem((item) => {
          item.setTitle("\u53CD\u63A8\u56FE\u7247\u63D0\u793A\u8BCD");
          item.setIcon("image");
          item.onClick(async () => {
            await this.generateImageReversePromptNode(node.canvas, node);
          });
        });
      }
    }
  }
  addSelectionMenuItem(menu, canvas) {
    if (canvas.readonly) {
      return;
    }
    const selection = canvas.getSelectionData().nodes;
    if (selection.length === 0) {
      return;
    }
    const selectedImageNodes = this.getSelectedImageNodes(canvas);
    if (selectedImageNodes.length > 0) {
      menu.addItem((item) => {
        item.setTitle(selectedImageNodes.length > 1 ? "\u590D\u5236\u56FE\u7247\uFF08\u9996\u5F20\uFF09" : "\u590D\u5236\u56FE\u7247");
        item.setIcon("copy");
        item.onClick(async () => {
          await this.copyImageNodeToClipboard(selectedImageNodes[0]);
        });
      });
    }
    menu.addItem((item) => {
      item.setTitle("\u751F\u6210\u89C6\u9891");
      item.setIcon("video");
      item.onClick(async () => {
        await this.generateVideoForContext(canvas);
      });
    });
    if (!this.settings.geminiApiKey.trim()) {
      return;
    }
    menu.addItem((item) => {
      item.setTitle("\u751F\u6210\u5355\u955C\u5934\u63D0\u793A\u8BCD");
      item.setIcon("sparkles");
      item.onClick(async () => {
        await this.generatePromptNodeForContext(canvas, "single");
      });
    });
    menu.addItem((item) => {
      item.setTitle("\u751F\u6210\u955C\u5934\u7EC4\u63D0\u793A\u8BCD");
      item.setIcon("gallery-horizontal");
      item.onClick(async () => {
        await this.generatePromptNodeForContext(canvas, "group");
      });
    });
    if (selection.some((node) => node.type === "file" && typeof node.file === "string" && this.isImagePath(node.file))) {
      menu.addItem((item) => {
        item.setTitle("\u53CD\u63A8\u56FE\u7247\u63D0\u793A\u8BCD");
        item.setIcon("image");
        item.onClick(async () => {
          await this.generateImageReversePromptNode(canvas);
        });
      });
    }
    if (this.resolvePromptRevisionContext(canvas)) {
      menu.addItem((item) => {
        item.setTitle("\u6839\u636E\u53CD\u9988\u4FEE\u6539\u63D0\u793A\u8BCD");
        item.setIcon("pencil");
        item.onClick(async () => {
          await this.revisePromptNodeFromFeedback(canvas);
        });
      });
    }
  }
  async generatePromptNodeFromActiveSelection(mode) {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new import_obsidian.Notice("\u8BF7\u5148\u805A\u7126\u4E00\u4E2A Canvas \u89C6\u56FE\u3002");
      return;
    }
    await this.generatePromptNodeForContext(canvas, mode);
  }
  async generateVideoFromActiveSelection() {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new import_obsidian.Notice("\u8BF7\u5148\u805A\u7126\u4E00\u4E2A Canvas \u89C6\u56FE\u3002");
      return;
    }
    await this.generateVideoForContext(canvas);
  }
  async revisePromptNodeFromActiveSelection() {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new import_obsidian.Notice("\u8BF7\u5148\u805A\u7126\u4E00\u4E2A Canvas \u89C6\u56FE\u3002");
      return;
    }
    await this.revisePromptNodeFromFeedback(canvas);
  }
  async viewPromptHistoryFromActiveSelection() {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new import_obsidian.Notice("\u8BF7\u5148\u805A\u7126\u4E00\u4E2A Canvas \u89C6\u56FE\u3002");
      return;
    }
    const promptNode = Array.from(canvas.selection.values()).find((node) => this.isGeneratedPromptNode(node.getData()));
    if (!promptNode) {
      new import_obsidian.Notice("\u8BF7\u5148\u9009\u4E2D\u4E00\u4E2A\u5DF2\u751F\u6210\u7684 prompt \u8282\u70B9\u3002");
      return;
    }
    this.openPromptHistoryModal(canvas, promptNode);
  }
  async generateImageReversePromptFromActiveSelection() {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new import_obsidian.Notice("\u8BF7\u5148\u805A\u7126\u4E00\u4E2A Canvas \u89C6\u56FE\u3002");
      return;
    }
    await this.generateImageReversePromptNode(canvas);
  }
  getActiveCanvas(activeLeaf) {
    var _a;
    if (!activeLeaf) {
      return null;
    }
    const view = activeLeaf.view;
    return (_a = view.canvas) != null ? _a : null;
  }
  isSupportedAnchorNode(node) {
    if (node.type === "file" && typeof node.file === "string") {
      return this.isImagePath(node.file);
    }
    return node.type === "text" && !this.isGeneratedPromptNode(node);
  }
  isGeneratedPromptNode(node) {
    return node.type === "text" && typeof node.text === "string" ? node.text.trim().startsWith(PROMPT_NODE_HEADER) : false;
  }
  async generateVideoForContext(canvas, anchorNode) {
    var _a, _b;
    if (canvas.readonly) {
      new import_obsidian.Notice("\u5F53\u524D Canvas \u5904\u4E8E\u53EA\u8BFB\u72B6\u6001\u3002");
      return;
    }
    const vaultBasePath = this.getVaultBasePath();
    if (!vaultBasePath) {
      new import_obsidian.Notice("\u5F53\u524D\u73AF\u5883\u4E0D\u652F\u6301\u8C03\u7528\u672C\u5730 dreamina CLI\u3002\u8BF7\u5728\u684C\u9762\u7AEF Obsidian \u4E2D\u4F7F\u7528\u3002");
      return;
    }
    const activeFile = this.app.workspace.getActiveFile();
    if (!activeFile || activeFile.extension !== "canvas") {
      new import_obsidian.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A Canvas \u6587\u4EF6\u3002");
      return;
    }
    const canvasData = this.getCanvasData(canvas, activeFile);
    const promptNode = this.resolveSelectedPromptNode(canvas, anchorNode);
    const context = promptNode ? (_a = this.resolveShotContext(canvasData, activeFile, canvas, promptNode)) != null ? _a : this.resolveVideoShotContext(canvasData, activeFile, canvas, anchorNode) : this.resolveVideoShotContext(canvasData, activeFile, canvas, anchorNode);
    if (!context) {
      new import_obsidian.Notice("\u6CA1\u6709\u89E3\u6790\u51FA\u53EF\u7528\u4E8E\u751F\u6210\u89C6\u9891\u7684\u955C\u5934\u5185\u5BB9\u3002");
      return;
    }
    new import_obsidian.Notice("\u6B63\u5728\u63D0\u4EA4 Dreamina \u89C6\u9891\u4EFB\u52A1...");
    try {
      const preparedPrompt = await this.prepareVideoPromptForDreamina(context, activeFile, promptNode);
      const generatedPromptNode = promptNode != null ? promptNode : this.createPromptTextNode(
        canvas,
        (_b = context.anchorNode) != null ? _b : anchorNode,
        this.formatPromptNodeText(preparedPrompt.prompt),
        "generated",
        this.buildPromptHistoryEntries(
          preparedPrompt.prompt,
          preparedPrompt.autoGenerated ? "AI \u8865\u5168\u89C6\u9891\u63D0\u793A\u8BCD" : "\u89C6\u9891\u751F\u6210\u4F7F\u7528\u7684\u63D0\u793A\u8BCD"
        ),
        {
          mode: context.mode,
          sourceNodeIds: context.sourceNodeIds,
          sourceGroupId: context.sourceGroupId,
          parentPromptNodeId: null,
          origin: "generated"
        }
      );
      const videoAsset = await this.generateVideoWithDreamina(context, activeFile, preparedPrompt.prompt);
      const videoNode = this.createVideoFileNode(canvas, generatedPromptNode, videoAsset.vaultPath);
      this.linkPromptNodes(canvas, generatedPromptNode, videoNode, "generated");
      this.requestCanvasSave(canvas);
      new import_obsidian.Notice("\u89C6\u9891\u5DF2\u751F\u6210\u5E76\u63D2\u5165\u5230 Canvas\u3002");
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Dreamina \u8BF7\u6C42\u5931\u8D25\u3002";
      new import_obsidian.Notice(message);
    }
  }
  resolveSelectedPromptNode(canvas, anchorNode) {
    var _a;
    if (anchorNode && this.isGeneratedPromptNode(anchorNode.getData())) {
      return anchorNode;
    }
    return (_a = Array.from(canvas.selection.values()).find((node) => this.isGeneratedPromptNode(node.getData()))) != null ? _a : null;
  }
  resolveVideoShotContext(canvasData, canvasFile, canvas, anchorNode) {
    const selectedNodes = canvas.getSelectionData().nodes;
    const selectedImageCount = selectedNodes.filter(
      (node) => node.type === "file" && typeof node.file === "string" && this.isImagePath(node.file)
    ).length;
    if (selectedImageCount > 1) {
      return this.resolveGroupShotContext(canvasData, canvasFile, canvas, anchorNode);
    }
    const single = this.resolveSingleShotContext(canvasData, canvasFile, canvas, anchorNode);
    if ((single == null ? void 0 : single.imageNodes.length) || (single == null ? void 0 : single.textNode) || (single == null ? void 0 : single.dialogueText.trim())) {
      return single;
    }
    return this.resolveGroupShotContext(canvasData, canvasFile, canvas, anchorNode);
  }
  async prepareVideoPromptForDreamina(context, canvasFile, promptNode) {
    var _a;
    if (promptNode && this.isGeneratedPromptNode(promptNode.getData())) {
      return {
        prompt: this.stripPromptNodeHeader((_a = promptNode.getData().text) != null ? _a : ""),
        autoGenerated: false
      };
    }
    const explicitPrompt = this.extractExplicitVideoPrompt(context);
    if (explicitPrompt) {
      return {
        prompt: explicitPrompt,
        autoGenerated: false
      };
    }
    if (!this.settings.geminiApiKey.trim()) {
      throw new Error("\u5F53\u524D\u6CA1\u6709\u955C\u5934 prompt\uFF0C\u4E14\u672A\u914D\u7F6E Gemini API Key\uFF0C\u65E0\u6CD5\u6839\u636E\u56FE\u7247\u81EA\u52A8\u8865\u5168\u89C6\u9891\u63D0\u793A\u8BCD\u3002");
    }
    const prompt = await this.generateVideoPromptWithGemini(
      context.imageNodes,
      context.textNode,
      canvasFile,
      context.dialogueText,
      context.groupNotes
    );
    return {
      prompt,
      autoGenerated: true
    };
  }
  extractExplicitVideoPrompt(context) {
    var _a, _b, _c;
    const parts = [
      (_c = (_b = (_a = context.textNode) == null ? void 0 : _a.text) == null ? void 0 : _b.trim()) != null ? _c : "",
      context.groupNotes.trim(),
      context.dialogueText.trim() ? `\u53F0\u8BCD\uFF1A
${context.dialogueText.trim()}` : "",
      this.settings.globalDirection.trim() ? `\u5168\u5C40\u98CE\u683C\uFF1A
${this.settings.globalDirection.trim()}` : "",
      this.settings.suffix.trim()
    ].filter((part) => part.length > 0);
    const prompt = parts.join("\n\n").trim();
    return prompt.length > 0 ? prompt : "";
  }
  async generateVideoWithDreamina(context, canvasFile, prompt) {
    const output = await this.ensureDreaminaOutputLocation(canvasFile);
    const localImagePaths = context.imageNodes.map((node) => this.resolveImageDisplayPath(canvasFile, node.file)).map((vaultPath) => this.getVaultAbsolutePath(vaultPath)).filter((item) => typeof item === "string" && item.length > 0);
    let task;
    if (localImagePaths.length === 0) {
      task = await this.submitTextToVideoTask(prompt);
    } else if (localImagePaths.length === 1) {
      task = await this.submitImageToVideoTask(localImagePaths[0], prompt);
    } else {
      task = await this.submitMultiImageToVideoTask(localImagePaths, prompt);
    }
    if (!task.submitId) {
      throw new Error(`Dreamina \u672A\u8FD4\u56DE submit_id\u3002
${(task.stdout || task.stderr).trim()}`);
    }
    if (task.genStatus === "fail") {
      throw new Error(task.failReason || "Dreamina \u63D0\u4EA4\u5931\u8D25\u3002");
    }
    return await this.waitForDreaminaVideo(task.submitId, output.absoluteDir, output.vaultDir);
  }
  async generatePromptNodeForContext(canvas, mode, anchorNode) {
    var _a, _b;
    if (canvas.readonly) {
      new import_obsidian.Notice("\u5F53\u524D Canvas \u5904\u4E8E\u53EA\u8BFB\u72B6\u6001\u3002");
      return;
    }
    if (!this.settings.geminiApiKey.trim()) {
      new import_obsidian.Notice("\u8BF7\u5148\u5728\u63D2\u4EF6\u8BBE\u7F6E\u91CC\u586B\u5199 Gemini API Key\u3002");
      return;
    }
    const activeFile = this.app.workspace.getActiveFile();
    if (!activeFile || activeFile.extension !== "canvas") {
      new import_obsidian.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A Canvas \u6587\u4EF6\u3002");
      return;
    }
    const canvasData = this.getCanvasData(canvas, activeFile);
    const context = mode === "group" ? this.resolveGroupShotContext(canvasData, activeFile, canvas, anchorNode) : this.resolveSingleShotContext(canvasData, activeFile, canvas, anchorNode);
    if (!context) {
      new import_obsidian.Notice("\u6CA1\u6709\u89E3\u6790\u51FA\u53EF\u7528\u7684\u955C\u5934\u5185\u5BB9\u3002");
      return;
    }
    new import_obsidian.Notice(mode === "group" ? "\u6B63\u5728\u751F\u6210\u955C\u5934\u7EC4\u63D0\u793A\u8BCD..." : "\u6B63\u5728\u751F\u6210\u5355\u955C\u5934\u63D0\u793A\u8BCD...");
    try {
      const prompt = await this.generateVideoPromptWithGemini(
        context.imageNodes,
        context.textNode,
        activeFile,
        context.dialogueText,
        context.groupNotes
      );
      const promptNode = this.createPromptTextNode(
        canvas,
        (_a = context.anchorNode) != null ? _a : anchorNode,
        this.formatPromptNodeText(prompt),
        "generated",
        this.buildPromptHistoryEntries(prompt, "AI \u751F\u6210"),
        {
          mode: context.mode,
          sourceNodeIds: context.sourceNodeIds,
          sourceGroupId: context.sourceGroupId,
          parentPromptNodeId: context.anchorNode && this.isGeneratedPromptNode(context.anchorNode.getData()) ? (_b = context.anchorNode.id) != null ? _b : null : null,
          origin: "generated"
        }
      );
      if (context.anchorNode && this.isGeneratedPromptNode(context.anchorNode.getData())) {
        this.linkPromptNodes(canvas, context.anchorNode, promptNode, "generated");
      }
      this.requestCanvasSave(canvas);
      new import_obsidian.Notice("\u5DF2\u5728 Canvas \u4E2D\u63D2\u5165\u89C6\u9891\u63D0\u793A\u8BCD\u8282\u70B9\u3002");
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Gemini \u8BF7\u6C42\u5931\u8D25\u3002";
      new import_obsidian.Notice(message);
    }
  }
  async generateImageReversePromptNode(canvas, anchorNode) {
    if (canvas.readonly) {
      new import_obsidian.Notice("\u5F53\u524D Canvas \u5904\u4E8E\u53EA\u8BFB\u72B6\u6001\u3002");
      return;
    }
    if (!this.settings.geminiApiKey.trim()) {
      new import_obsidian.Notice("\u8BF7\u5148\u5728\u63D2\u4EF6\u8BBE\u7F6E\u91CC\u586B\u5199 Gemini API Key\u3002");
      return;
    }
    const activeFile = this.app.workspace.getActiveFile();
    if (!activeFile || activeFile.extension !== "canvas") {
      new import_obsidian.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A Canvas \u6587\u4EF6\u3002");
      return;
    }
    const imageNode = this.resolveImageReverseTarget(canvas, anchorNode);
    if (!imageNode) {
      new import_obsidian.Notice("\u8BF7\u5148\u9009\u4E2D\u4E00\u4E2A\u56FE\u7247\u8282\u70B9\u3002");
      return;
    }
    const runtimeAnchor = anchorNode != null ? anchorNode : canvas.nodes.get(imageNode.id);
    new import_obsidian.Notice("\u6B63\u5728\u53CD\u63A8\u56FE\u7247\u63D0\u793A\u8BCD...");
    try {
      const prompt = await this.generateImageReversePromptWithGemini(imageNode, activeFile);
      this.createPromptTextNode(
        canvas,
        runtimeAnchor,
        this.formatImageReversePromptNodeText(prompt),
        "generated"
      );
      this.requestCanvasSave(canvas);
      new import_obsidian.Notice("\u5DF2\u5728 Canvas \u4E2D\u63D2\u5165\u56FE\u7247\u53CD\u63A8\u63D0\u793A\u8BCD\u8282\u70B9\u3002");
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Gemini \u8BF7\u6C42\u5931\u8D25\u3002";
      new import_obsidian.Notice(message);
    }
  }
  async revisePromptNodeFromFeedback(canvas) {
    var _a, _b, _c, _d, _e, _f;
    if (canvas.readonly) {
      new import_obsidian.Notice("\u5F53\u524D Canvas \u5904\u4E8E\u53EA\u8BFB\u72B6\u6001\u3002");
      return;
    }
    if (!this.settings.geminiApiKey.trim()) {
      new import_obsidian.Notice("\u8BF7\u5148\u5728\u63D2\u4EF6\u8BBE\u7F6E\u91CC\u586B\u5199 Gemini API Key\u3002");
      return;
    }
    const activeFile = this.app.workspace.getActiveFile();
    if (!activeFile || activeFile.extension !== "canvas") {
      new import_obsidian.Notice("\u8BF7\u5148\u6253\u5F00\u4E00\u4E2A Canvas \u6587\u4EF6\u3002");
      return;
    }
    const revisionContext = this.resolvePromptRevisionContext(canvas);
    if (!revisionContext) {
      new import_obsidian.Notice("\u8BF7\u540C\u65F6\u9009\u4E2D\u4E00\u4E2A\u5DF2\u751F\u6210\u7684 prompt \u8282\u70B9\u548C\u81F3\u5C11\u4E00\u4E2A\u53CD\u9988\u6587\u672C\u8282\u70B9\u3002");
      return;
    }
    const canvasData = this.getCanvasData(canvas, activeFile);
    const shotContext = this.resolveShotContext(canvasData, activeFile, canvas, revisionContext.promptNode);
    new import_obsidian.Notice("\u6B63\u5728\u6839\u636E\u53CD\u9988\u4FEE\u6539\u63D0\u793A\u8BCD...");
    try {
      const revisedPrompt = await this.reviseVideoPromptWithGemini({
        canvasFile: activeFile,
        promptNode: revisionContext.promptNode,
        feedbackText: revisionContext.feedbackText,
        imageNodes: (_a = shotContext == null ? void 0 : shotContext.imageNodes) != null ? _a : [],
        textNode: (_b = shotContext == null ? void 0 : shotContext.textNode) != null ? _b : null,
        dialogueText: (_c = shotContext == null ? void 0 : shotContext.dialogueText) != null ? _c : "",
        groupNotes: (_d = shotContext == null ? void 0 : shotContext.groupNotes) != null ? _d : ""
      });
      const promptNode = this.createPromptTextNode(
        canvas,
        revisionContext.promptNode,
        this.formatPromptNodeText(revisedPrompt),
        "revision",
        this.buildPromptHistoryEntries(
          revisedPrompt,
          "AI \u4FEE\u6539",
          this.getPromptNodeHistoryEntries(revisionContext.promptNode)
        ),
        {
          ...(_e = this.getPromptNodeMeta(revisionContext.promptNode)) != null ? _e : {},
          parentPromptNodeId: (_f = revisionContext.promptNode.id) != null ? _f : null,
          origin: "revision"
        }
      );
      this.linkPromptNodes(canvas, revisionContext.promptNode, promptNode, "revision");
      this.requestCanvasSave(canvas);
      new import_obsidian.Notice("\u5DF2\u6839\u636E\u53CD\u9988\u65B0\u589E\u4FEE\u8BA2\u7248 prompt \u8282\u70B9\u3002");
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Gemini \u8BF7\u6C42\u5931\u8D25\u3002";
      new import_obsidian.Notice(message);
    }
  }
  getCanvasData(canvas, canvasFile) {
    void canvasFile;
    return canvas.getData();
  }
  resolveShotContext(canvasData, canvasFile, canvas, anchorNode) {
    const meta = anchorNode ? this.getPromptNodeMeta(anchorNode) : null;
    return (meta == null ? void 0 : meta.mode) === "single" ? this.resolveSingleShotContext(canvasData, canvasFile, canvas, anchorNode) : this.resolveGroupShotContext(canvasData, canvasFile, canvas, anchorNode);
  }
  resolveSingleShotContext(canvasData, canvasFile, canvas, anchorNode) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    const anchorData = anchorNode == null ? void 0 : anchorNode.getData();
    const selectedNodes = canvas.getSelectionData().nodes;
    const selectedIds = new Set(selectedNodes.map((node) => node.id));
    const neighborMap = this.buildNeighborMap((_a = canvasData.edges) != null ? _a : []);
    const targetGroup = this.findTargetGroupNode(canvasData.nodes, selectedIds, anchorData);
    const scopedNodes = this.resolveScopedNodes(canvasData.nodes, selectedIds, anchorData, neighborMap);
    const textNodes = scopedNodes.filter(
      (node) => node.type === "text" && typeof node.text === "string" && node.text.trim().length > 0 && !this.isGeneratedPromptNode(node)
    );
    const imageNodes = scopedNodes.filter(
      (node) => node.type === "file" && typeof node.file === "string" && this.isImagePath(node.file)
    );
    const sortedImageNodes = this.sortImageNodes(imageNodes);
    const imageNode = this.resolveBestImageNode(anchorData, sortedImageNodes, textNodes);
    const singleTextNodes = textNodes.filter((node) => {
      const order = this.getShotOrder(node);
      return order === void 0 || order === 1;
    });
    const candidateTextNodes = singleTextNodes.length > 0 ? singleTextNodes : textNodes;
    const textContext = this.extractTextContext(candidateTextNodes);
    const matchedTextNode = imageNode ? (_b = this.resolveBestTextNode(anchorData, imageNode, candidateTextNodes, neighborMap)) != null ? _b : this.findNearestTextNode(imageNode, candidateTextNodes) : (_d = (_c = this.resolveAnchorTextNode(anchorData, candidateTextNodes)) != null ? _c : candidateTextNodes[0]) != null ? _d : null;
    const textNode = matchedTextNode ? {
      ...matchedTextNode,
      text: textContext.direction || matchedTextNode.text
    } : textContext.direction ? {
      id: (_e = anchorData == null ? void 0 : anchorData.id) != null ? _e : this.createId(),
      type: "text",
      x: (_f = anchorData == null ? void 0 : anchorData.x) != null ? _f : 0,
      y: (_g = anchorData == null ? void 0 : anchorData.y) != null ? _g : 0,
      width: (_h = anchorData == null ? void 0 : anchorData.width) != null ? _h : 320,
      height: (_i = anchorData == null ? void 0 : anchorData.height) != null ? _i : 180,
      text: textContext.direction
    } : null;
    if (!imageNode && !textNode && !textContext.dialogue.trim()) {
      return null;
    }
    return {
      imageNodes: imageNode ? [imageNode] : [],
      imageNode,
      textNode,
      dialogueText: textContext.dialogue,
      groupNotes: "",
      anchorNode: anchorNode != null ? anchorNode : imageNode ? canvas.nodes.get(imageNode.id) : (matchedTextNode == null ? void 0 : matchedTextNode.id) ? canvas.nodes.get(matchedTextNode.id) : void 0,
      mode: "single",
      sourceNodeIds: scopedNodes.map((node) => node.id).filter((id) => typeof id === "string" && id.length > 0),
      sourceGroupId: (_j = targetGroup == null ? void 0 : targetGroup.id) != null ? _j : null
    };
  }
  resolveGroupShotContext(canvasData, canvasFile, canvas, anchorNode) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j;
    const anchorData = anchorNode == null ? void 0 : anchorNode.getData();
    const selectedNodes = canvas.getSelectionData().nodes;
    const selectedIds = new Set(selectedNodes.map((node) => node.id));
    const neighborMap = this.buildNeighborMap((_a = canvasData.edges) != null ? _a : []);
    const targetGroup = this.findTargetGroupNode(canvasData.nodes, selectedIds, anchorData);
    const scopedNodes = this.resolveScopedNodes(canvasData.nodes, selectedIds, anchorData, neighborMap);
    const textNodes = scopedNodes.filter(
      (node) => node.type === "text" && typeof node.text === "string" && node.text.trim().length > 0 && !this.isGeneratedPromptNode(node)
    );
    const textContext = this.extractTextContext(textNodes);
    const imageNodes = scopedNodes.filter(
      (node) => node.type === "file" && typeof node.file === "string" && this.isImagePath(node.file)
    );
    const sortedImageNodes = this.sortImageNodes(imageNodes);
    const imageNode = this.resolveBestImageNode(anchorData, sortedImageNodes, textNodes);
    const frameContexts = textNodes.map((node) => {
      const text = node.text.trim();
      const frameContext = this.extractTextContext([{ ...node, text }]);
      return {
        imageNode: null,
        sourceNode: node,
        direction: frameContext.direction || text,
        dialogue: frameContext.dialogue,
        order: this.getShotOrder(node)
      };
    });
    const orderedFrameContexts = this.sortFrameContexts(frameContexts);
    const matchedTextNode = (_b = textNodes.find((node) => this.getTextNodeRole(node) !== "dialogue")) != null ? _b : null;
    const textNode = matchedTextNode ? {
      ...matchedTextNode,
      text: textContext.direction || matchedTextNode.text
    } : textContext.direction ? {
      id: (_c = anchorData == null ? void 0 : anchorData.id) != null ? _c : this.createId(),
      type: "text",
      x: (_d = anchorData == null ? void 0 : anchorData.x) != null ? _d : 0,
      y: (_e = anchorData == null ? void 0 : anchorData.y) != null ? _e : 0,
      width: (_f = anchorData == null ? void 0 : anchorData.width) != null ? _f : 320,
      height: (_g = anchorData == null ? void 0 : anchorData.height) != null ? _g : 180,
      text: textContext.direction
    } : null;
    if (sortedImageNodes.length === 0 && !textNode && !textContext.dialogue.trim()) {
      return null;
    }
    const runtimeAnchor = (_i = (_h = anchorNode != null ? anchorNode : (anchorData == null ? void 0 : anchorData.id) ? canvas.nodes.get(anchorData.id) : void 0) != null ? _h : (matchedTextNode == null ? void 0 : matchedTextNode.id) ? canvas.nodes.get(matchedTextNode.id) : void 0) != null ? _i : imageNode ? canvas.nodes.get(imageNode.id) : void 0;
    return {
      imageNodes: sortedImageNodes,
      imageNode,
      textNode,
      dialogueText: textContext.dialogue,
      groupNotes: this.buildReferenceFrameInstruction(orderedFrameContexts),
      anchorNode: runtimeAnchor,
      mode: "group",
      sourceNodeIds: scopedNodes.map((node) => node.id).filter((id) => typeof id === "string" && id.length > 0),
      sourceGroupId: (_j = targetGroup == null ? void 0 : targetGroup.id) != null ? _j : null
    };
  }
  resolveBestImageNode(anchorData, imageNodes, textNodes) {
    if ((anchorData == null ? void 0 : anchorData.type) === "file" && this.isImagePath(anchorData.file)) {
      return anchorData;
    }
    if (imageNodes.length === 1) {
      return imageNodes[0];
    }
    if ((anchorData == null ? void 0 : anchorData.type) === "text" && typeof anchorData.text === "string") {
      return this.findNearestImageNode(anchorData, imageNodes);
    }
    if (textNodes.length === 1) {
      return this.findNearestImageNode(textNodes[0], imageNodes);
    }
    return imageNodes[0];
  }
  resolveBestTextNode(anchorData, imageNode, textNodes, neighborMap) {
    if ((anchorData == null ? void 0 : anchorData.type) === "text" && typeof anchorData.text === "string") {
      const text = anchorData.text.trim();
      if (text.length > 0) {
        return anchorData;
      }
    }
    return this.findConnectedTextNodeInComponent(imageNode, textNodes, neighborMap);
  }
  resolveAnchorTextNode(anchorData, textNodes) {
    var _a;
    if ((anchorData == null ? void 0 : anchorData.type) === "text" && typeof anchorData.text === "string") {
      const text = anchorData.text.trim();
      if (text.length > 0) {
        return anchorData;
      }
    }
    return (_a = textNodes[0]) != null ? _a : null;
  }
  findNearestImageNode(anchorNode, imageNodes) {
    if (imageNodes.length === 0) {
      return null;
    }
    let bestNode = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const imageNode of imageNodes) {
      const distance = this.distanceBetween(anchorNode, imageNode);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestNode = imageNode;
      }
    }
    return bestNode;
  }
  sortImageNodes(imageNodes) {
    return [...imageNodes].sort((left, right) => {
      const yDiff = left.y - right.y;
      if (Math.abs(yDiff) > 80) {
        return yDiff;
      }
      return left.x - right.x;
    });
  }
  sortFrameContexts(frameContexts) {
    return [...frameContexts].sort((left, right) => {
      var _a, _b;
      const leftOrder = (_a = left.order) != null ? _a : Number.POSITIVE_INFINITY;
      const rightOrder = (_b = right.order) != null ? _b : Number.POSITIVE_INFINITY;
      if (leftOrder !== rightOrder) {
        return leftOrder - rightOrder;
      }
      const yDiff = left.sourceNode.y - right.sourceNode.y;
      if (Math.abs(yDiff) > 80) {
        return yDiff;
      }
      return left.sourceNode.x - right.sourceNode.x;
    });
  }
  getShotOrder(node) {
    if (!node) {
      return void 0;
    }
    const raw = node.text.trim();
    const match = raw.match(/^(?:镜头|shot)\s*([0-9]{1,3})\s*[:：]/i);
    if (!match) {
      return void 0;
    }
    const value = Number.parseInt(match[1], 10);
    return Number.isFinite(value) ? value : void 0;
  }
  buildReferenceFrameInstruction(frameContexts) {
    if (frameContexts.length <= 1) {
      return "";
    }
    const frameLines = frameContexts.map((frame, index) => {
      const parts = [`\u955C\u5934 ${index + 1}`];
      parts.push(frame.imageNode ? "\u6709\u53C2\u8003\u56FE" : "\u65E0\u53C2\u8003\u56FE\uFF0C\u4EC5\u6709\u6587\u5B57\u811A\u672C");
      if (frame.direction.trim()) {
        parts.push(`\u8981\u70B9\uFF1A${frame.direction.trim()}`);
      }
      if (frame.dialogue.trim()) {
        parts.push(`\u53F0\u8BCD\uFF1A${frame.dialogue.trim()}`);
      }
      return parts.join("\uFF0C");
    });
    const hasDialogue = frameContexts.some((frame) => frame.dialogue.trim().length > 0);
    return [
      "\u8FD9\u662F\u4E00\u4E2A\u955C\u5934\u7EC4\u4EFB\u52A1\u3002",
      `\u955C\u5934\u987A\u5E8F\uFF1A
${frameLines.join("\n")}`,
      hasDialogue ? "\u5982\u679C\u67D0\u4E2A\u955C\u5934\u63D0\u4F9B\u4E86\u53F0\u8BCD\uFF0C\u6700\u7EC8 Prompt \u4E2D\u5FC5\u987B\u4FDD\u7559\u5BF9\u5E94\u955C\u5934\u7684\u53F0\u8BCD\uFF0C\u4E0D\u8981\u6539\u5199\u53F0\u8BCD\u5185\u5BB9\u3002" : "",
      frameContexts.some((frame) => !frame.imageNode) ? "\u5BF9\u4E8E\u6CA1\u6709\u53C2\u8003\u56FE\u7684\u955C\u5934\uFF0C\u9700\u8981\u4E25\u683C\u6839\u636E\u6587\u5B57\u811A\u672C\u8865\u5168\u753B\u9762\u3001\u4EBA\u7269\u3001\u52A8\u4F5C\u548C\u955C\u5934\u8BBE\u8BA1\u3002" : "",
      "\u8BF7\u6839\u636E\u955C\u5934\u987A\u5E8F\u81EA\u884C\u8865\u5168\u81EA\u7136\u3001\u6E05\u6670\u7684\u5207\u6362\u8282\u594F\u3002"
    ].filter((line) => line.length > 0).join("\n");
  }
  resolveImageReverseTarget(canvas, anchorNode) {
    var _a;
    const anchorData = anchorNode == null ? void 0 : anchorNode.getData();
    if ((anchorData == null ? void 0 : anchorData.type) === "file" && typeof anchorData.file === "string" && this.isImagePath(anchorData.file)) {
      return anchorData;
    }
    const selectedNodes = canvas.getSelectionData().nodes;
    return (_a = selectedNodes.find(
      (node) => node.type === "file" && typeof node.file === "string" && this.isImagePath(node.file)
    )) != null ? _a : null;
  }
  async generateVideoPromptWithGemini(imageNodes, textNode, canvasFile, dialogueText, groupNotes) {
    var _a;
    const imagePayloads = await this.prepareGeminiImagePayloads(imageNodes, canvasFile);
    const imageLabel = imagePayloads.length > 0 ? imagePayloads.map((item) => item.path).join("\u3001") : "\u672A\u63D0\u4F9B\u955C\u5934\u56FE";
    const directionText = ((_a = textNode == null ? void 0 : textNode.text) == null ? void 0 : _a.trim()) || "\u672A\u63D0\u4F9B\u5BFC\u6F14\u8BB2\u620F\u6587\u672C";
    const promptText = this.replaceTemplateValue(
      this.replaceTemplateValue(this.settings.promptTemplate, "{{image}}", imageLabel),
      "{{direction}}",
      directionText
    );
    const dialogueBlock = dialogueText.trim().length > 0 ? `
\u53F0\u8BCD\uFF08\u5FC5\u987B\u5B8C\u6574\u4FDD\u7559\u539F\u6587\uFF09:
${dialogueText}` : "";
    const globalDirectionBlock = this.settings.globalDirection.trim() ? `
\u5168\u5C40\u98CE\u683C\u5907\u6CE8\uFF1A
${this.settings.globalDirection.trim()}` : "";
    const groupBlock = groupNotes.trim().length > 0 ? `
${groupNotes.trim()}` : "";
    const parts = imagePayloads.map((item) => ({
      inline_data: {
        mime_type: item.mimeType,
        data: item.data
      }
    }));
    parts.push({
      text: `${promptText}${dialogueBlock}${globalDirectionBlock}${groupBlock}
${this.settings.suffix}`.trim()
    });
    const endpoint = `${this.settings.geminiEndpoint.replace(/\/$/, "")}/${this.settings.geminiModel}:generateContent`;
    const response = await (0, import_obsidian.requestUrl)({
      url: endpoint,
      method: "POST",
      contentType: "application/json",
      headers: {
        "x-goog-api-key": this.settings.geminiApiKey.trim()
      },
      body: JSON.stringify({
        contents: [
          {
            parts
          }
        ],
        system_instruction: {
          parts: [
            {
              text: "\u4F60\u662F\u4E13\u4E1A\u7684\u89C6\u9891\u751F\u6210\u63D0\u793A\u8BCD\u5BFC\u6F14\uFF0C\u53EA\u8F93\u51FA\u6700\u7EC8\u53EF\u76F4\u63A5\u4F7F\u7528\u7684\u4E2D\u6587\u89C6\u9891\u751F\u6210 Prompt\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002"
            }
          ]
        },
        generationConfig: {
          temperature: 0.4
        }
      })
    });
    const text = this.extractGeminiText(response.json);
    if (!text) {
      throw new Error("Gemini \u6CA1\u6709\u8FD4\u56DE\u53EF\u7528\u7684\u6587\u672C\u5185\u5BB9\u3002");
    }
    return text.trim();
  }
  async generateImageReversePromptWithGemini(imageNode, canvasFile) {
    const imagePayloads = await this.prepareGeminiImagePayloads([imageNode], canvasFile);
    const firstImage = imagePayloads[0];
    if (!firstImage) {
      throw new Error("\u627E\u4E0D\u5230\u53EF\u7528\u7684\u56FE\u7247\u6587\u4EF6\u3002");
    }
    const endpoint = `${this.settings.geminiEndpoint.replace(/\/$/, "")}/${this.settings.geminiModel}:generateContent`;
    const response = await (0, import_obsidian.requestUrl)({
      url: endpoint,
      method: "POST",
      contentType: "application/json",
      headers: {
        "x-goog-api-key": this.settings.geminiApiKey.trim()
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                inline_data: {
                  mime_type: firstImage.mimeType,
                  data: firstImage.data
                }
              },
              {
                text: "\u8BF7\u5148\u8F93\u51FA\u82F1\u6587\u5B8C\u6574\u63D0\u793A\u8BCD\u4E00\u6574\u6BB5\uFF0C\u518D\u7A7A\u4E00\u884C\u8F93\u51FA\u4E2D\u6587\u5B8C\u6574\u63D0\u793A\u8BCD\u4E00\u6574\u6BB5\u3002\u4E0D\u8981\u5C0F\u6807\u9898\uFF0C\u4E0D\u8981\u7F16\u53F7\uFF0C\u4E0D\u8981\u89E3\u91CA\uFF0C\u4E0D\u8981\u8865\u5145\u4EFB\u4F55\u989D\u5916\u8BF4\u660E\u3002\u82F1\u6587\u548C\u4E2D\u6587\u90FD\u5FC5\u987B\u8986\u76D6\u4E3B\u4F53\u4E0E\u884C\u4E3A\u3001\u73AF\u5883\u4E0E\u80CC\u666F\u3001\u6784\u56FE\u4E0E\u955C\u5934\u3001\u753B\u9762\u6C1B\u56F4\u4E0E\u98CE\u683C\u3002\u5343\u4E07\u4E0D\u8981\u51FA\u73B0\u771F\u4EBA\u3001\u5199\u5B9E\u8FD9\u7C7B\u5B57\u773C\u3002"
              }
            ]
          }
        ],
        system_instruction: {
          parts: [
            {
              text: IMAGE_REVERSE_SYSTEM_PROMPT
            }
          ]
        },
        generationConfig: {
          temperature: 0.3
        }
      })
    });
    const text = this.extractGeminiText(response.json);
    if (!text) {
      throw new Error("Gemini \u6CA1\u6709\u8FD4\u56DE\u53EF\u7528\u7684\u53CD\u63A8\u63D0\u793A\u8BCD\u3002");
    }
    return text.trim();
  }
  async reviseVideoPromptWithGemini(input) {
    var _a, _b, _c;
    const originalPrompt = this.stripPromptNodeHeader((_a = input.promptNode.getData().text) != null ? _a : "");
    const directionText = ((_c = (_b = input.textNode) == null ? void 0 : _b.text) == null ? void 0 : _c.trim()) || "\u672A\u63D0\u4F9B\u5BFC\u6F14\u8BB2\u620F\u6587\u672C";
    const dialogueBlock = input.dialogueText.trim().length > 0 ? `
\u53F0\u8BCD\uFF08\u5FC5\u987B\u5B8C\u6574\u4FDD\u7559\u539F\u6587\uFF09:
${input.dialogueText}` : "";
    const globalDirectionBlock = this.settings.globalDirection.trim() ? `
\u5168\u5C40\u98CE\u683C\u5907\u6CE8\uFF1A
${this.settings.globalDirection.trim()}` : "";
    const parts = [];
    const imagePayloads = await this.prepareGeminiImagePayloads(input.imageNodes, input.canvasFile);
    for (const imagePayload of imagePayloads) {
      parts.push({
        inline_data: {
          mime_type: imagePayload.mimeType,
          data: imagePayload.data
        }
      });
    }
    parts.push({
      text: [
        "\u4F60\u662F\u8D44\u6DF1\u5206\u955C\u5BFC\u6F14\u548C\u89C6\u9891\u63D0\u793A\u8BCD\u7F16\u5267\u3002",
        "\u8BF7\u6839\u636E\u539F\u59CB\u63D0\u793A\u8BCD\u548C\u53CD\u9988\u610F\u89C1\uFF0C\u8F93\u51FA\u4FEE\u8BA2\u540E\u7684\u5355\u6BB5\u89C6\u9891\u63D0\u793A\u8BCD\u3002",
        "\u8981\u6C42\uFF1A",
        "1. \u5FC5\u987B\u5438\u6536\u53CD\u9988\u610F\u89C1\u3002",
        "2. \u4FDD\u7559\u955C\u5934\u6838\u5FC3\u53D9\u4E8B\u548C\u753B\u9762\u903B\u8F91\u3002",
        "3. \u5982\u679C\u63D0\u4F9B\u4E86\u53F0\u8BCD\uFF0C\u5FC5\u987B\u5B8C\u6574\u4FDD\u7559\u539F\u6587\uFF0C\u4E0D\u53EF\u5220\u51CF\uFF0C\u4E0D\u53EF\u6539\u5199\u3002",
        "4. \u53EA\u8F93\u51FA\u4FEE\u8BA2\u540E\u7684\u6700\u7EC8\u63D0\u793A\u8BCD\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002",
        "",
        `\u539F\u59CB\u63D0\u793A\u8BCD\uFF1A${originalPrompt}`,
        `\u5BFC\u6F14\u8BB2\u620F\uFF1A${directionText}`,
        `${dialogueBlock}`.trim(),
        `${globalDirectionBlock}`.trim(),
        input.groupNotes.trim(),
        `\u53CD\u9988\u610F\u89C1\uFF1A${input.feedbackText.trim()}`,
        this.settings.suffix
      ].filter((line) => line.length > 0).join("\n")
    });
    const endpoint = `${this.settings.geminiEndpoint.replace(/\/$/, "")}/${this.settings.geminiModel}:generateContent`;
    const response = await (0, import_obsidian.requestUrl)({
      url: endpoint,
      method: "POST",
      contentType: "application/json",
      headers: {
        "x-goog-api-key": this.settings.geminiApiKey.trim()
      },
      body: JSON.stringify({
        contents: [
          {
            parts
          }
        ],
        system_instruction: {
          parts: [
            {
              text: "\u4F60\u662F\u4E13\u4E1A\u7684\u89C6\u9891\u751F\u6210\u63D0\u793A\u8BCD\u5BFC\u6F14\uFF0C\u53EA\u8F93\u51FA\u6700\u7EC8\u53EF\u76F4\u63A5\u4F7F\u7528\u7684\u4E2D\u6587\u89C6\u9891\u751F\u6210 Prompt\uFF0C\u4E0D\u8981\u89E3\u91CA\u3002"
            }
          ]
        },
        generationConfig: {
          temperature: 0.4
        }
      })
    });
    const text = this.extractGeminiText(response.json);
    if (!text) {
      throw new Error("Gemini \u6CA1\u6709\u8FD4\u56DE\u53EF\u7528\u7684\u4FEE\u8BA2\u63D0\u793A\u8BCD\u3002");
    }
    return text.trim();
  }
  extractGeminiText(responseJson) {
    const candidates = responseJson == null ? void 0 : responseJson.candidates;
    if (!candidates) {
      return "";
    }
    const parts = candidates.flatMap((candidate) => {
      var _a, _b;
      return (_b = (_a = candidate.content) == null ? void 0 : _a.parts) != null ? _b : [];
    });
    return parts.map((part) => {
      var _a;
      return (_a = part.text) != null ? _a : "";
    }).filter((text) => text.trim().length > 0).join("\n").trim();
  }
  async submitTextToVideoTask(prompt) {
    const args = [
      "text2video",
      `--prompt=${prompt}`,
      `--duration=${this.settings.dreaminaDefaultDuration}`,
      `--ratio=${this.settings.dreaminaText2VideoRatio}`,
      `--model_version=${this.settings.dreaminaText2VideoModel}`
    ];
    return await this.executeDreaminaCommand(args);
  }
  async submitImageToVideoTask(imagePath, prompt) {
    const args = [
      "image2video",
      `--image=${imagePath}`,
      `--prompt=${prompt}`,
      `--duration=${this.settings.dreaminaDefaultDuration}`
    ];
    return await this.executeDreaminaCommand(args);
  }
  async submitMultiImageToVideoTask(imagePaths, prompt) {
    const args = [
      "multiframe2video",
      `--images=${imagePaths.join(",")}`
    ];
    if (imagePaths.length === 2) {
      args.push(`--prompt=${prompt}`);
      args.push(`--duration=${Math.max(2, Math.min(8, this.settings.dreaminaDefaultDuration))}`);
    } else {
      for (let index = 0; index < imagePaths.length - 1; index += 1) {
        args.push(`--transition-prompt=${prompt}`);
        args.push("--transition-duration=3");
      }
    }
    return await this.executeDreaminaCommand(args);
  }
  async waitForDreaminaVideo(submitId, downloadDir, vaultDir) {
    const startedAt = Date.now();
    const timeoutMs = Math.max(30, this.settings.dreaminaPollTimeoutSec) * 1e3;
    while (Date.now() - startedAt < timeoutMs) {
      const query = await this.queryDreaminaResult(submitId, downloadDir);
      if (query.genStatus === "success") {
        const downloaded = await this.findLatestVideoAsset(downloadDir, vaultDir);
        if (downloaded) {
          return downloaded;
        }
      }
      if (query.genStatus === "fail") {
        throw new Error(query.failReason || "Dreamina \u89C6\u9891\u751F\u6210\u5931\u8D25\u3002");
      }
      await this.sleep(Math.max(1e3, this.settings.dreaminaPollIntervalMs));
    }
    throw new Error(`Dreamina \u89C6\u9891\u751F\u6210\u8D85\u65F6\uFF0Csubmit_id: ${submitId}`);
  }
  async queryDreaminaResult(submitId, downloadDir) {
    return await this.executeDreaminaCommand([
      "query_result",
      `--submit_id=${submitId}`,
      `--download_dir=${downloadDir}`
    ]);
  }
  async executeDreaminaCommand(args) {
    const cliPath = this.resolveDreaminaCliPath();
    const result = await new Promise((resolve, reject) => {
      var _a;
      (0, import_node_child_process.execFile)(
        cliPath,
        args,
        {
          cwd: (_a = this.getVaultBasePath()) != null ? _a : void 0,
          maxBuffer: 1024 * 1024 * 8
        },
        (error, stdout, stderr) => {
          if (error && !stdout && !stderr) {
            reject(error);
            return;
          }
          resolve({
            stdout: stdout != null ? stdout : "",
            stderr: stderr != null ? stderr : ""
          });
        }
      );
    }).catch((error) => {
      const message = error instanceof Error ? error.message : "dreamina \u6267\u884C\u5931\u8D25\u3002";
      throw new Error(`dreamina \u6267\u884C\u5931\u8D25\uFF0C\u8BF7\u786E\u8BA4\u5DF2\u767B\u5F55\u4E14\u547D\u4EE4\u53EF\u7528\u3002
\u5F53\u524D\u8DEF\u5F84\uFF1A${cliPath}
${message}`);
    });
    const summary = this.parseDreaminaTaskSummary(result.stdout, result.stderr);
    if (!summary.submitId && /not found|ENOENT|command not found/i.test(`${result.stdout}
${result.stderr}`)) {
      throw new Error(`\u627E\u4E0D\u5230 dreamina \u547D\u4EE4\uFF0C\u8BF7\u5728\u8BBE\u7F6E\u91CC\u786E\u8BA4 CLI \u8DEF\u5F84\u3002
\u5F53\u524D\u8DEF\u5F84\uFF1A${cliPath}
${result.stderr || result.stdout}`.trim());
    }
    return summary;
  }
  resolveDreaminaCliPath() {
    var _a;
    const configured = this.settings.dreaminaCliPath.trim() || DEFAULT_SETTINGS.dreaminaCliPath;
    if (configured.includes("/") || configured.includes("\\")) {
      return this.expandHomePath(configured);
    }
    const home = (_a = process.env.HOME) == null ? void 0 : _a.trim();
    const candidates = [
      configured,
      home ? path.join(home, ".local/bin", configured) : "",
      home ? path.join(home, "bin", configured) : "",
      `/opt/homebrew/bin/${configured}`,
      `/usr/local/bin/${configured}`
    ].filter((item) => item.length > 0);
    for (const candidate of candidates) {
      if (candidate === configured) {
        continue;
      }
      if ((0, import_node_fs.existsSync)(candidate)) {
        return candidate;
      }
    }
    return configured;
  }
  expandHomePath(inputPath) {
    var _a;
    const home = (_a = process.env.HOME) == null ? void 0 : _a.trim();
    if (!home) {
      return inputPath;
    }
    if (inputPath === "~") {
      return home;
    }
    if (inputPath.startsWith("~/")) {
      return path.join(home, inputPath.slice(2));
    }
    return inputPath;
  }
  parseDreaminaTaskSummary(stdout, stderr) {
    var _a, _b, _c, _d, _e, _f, _g, _h, _i, _j, _k, _l, _m, _n, _o;
    const combined = `${stdout}
${stderr}`;
    const parsedObjects = this.extractJsonObjects(combined);
    for (const candidate of parsedObjects) {
      const submitId2 = (_b = (_a = this.readNestedString(candidate, ["submit_id"])) != null ? _a : this.readNestedString(candidate, ["data", "submit_id"])) != null ? _b : "";
      const genStatus2 = ((_e = (_d = (_c = this.readNestedString(candidate, ["gen_status"])) != null ? _c : this.readNestedString(candidate, ["data", "gen_status"])) != null ? _d : this.readNestedString(candidate, ["status"])) != null ? _e : "").toLowerCase();
      const failReason2 = (_g = (_f = this.readNestedString(candidate, ["fail_reason"])) != null ? _f : this.readNestedString(candidate, ["data", "fail_reason"])) != null ? _g : "";
      if (submitId2 || genStatus2 || failReason2) {
        return {
          submitId: submitId2,
          genStatus: genStatus2,
          failReason: failReason2,
          stdout,
          stderr
        };
      }
    }
    const submitId = (_i = (_h = combined.match(/submit[_\s-]*id["'\s:=]+([a-zA-Z0-9_-]+)/i)) == null ? void 0 : _h[1]) != null ? _i : "";
    const genStatus = (_l = (_k = (_j = combined.match(/gen[_\s-]*status["'\s:=]+([a-zA-Z0-9_-]+)/i)) == null ? void 0 : _j[1]) == null ? void 0 : _k.toLowerCase()) != null ? _l : combined.includes("success") ? "success" : combined.includes("querying") ? "querying" : combined.includes("fail") ? "fail" : "";
    const failReason = (_o = (_n = (_m = combined.match(/fail[_\s-]*reason["'\s:=]+([^\n]+)/i)) == null ? void 0 : _m[1]) == null ? void 0 : _n.trim()) != null ? _o : "";
    return {
      submitId,
      genStatus,
      failReason,
      stdout,
      stderr
    };
  }
  extractJsonObjects(raw) {
    const candidates = raw.split(/\n+/).map((line) => line.trim()).filter((line) => line.startsWith("{") && line.endsWith("}"));
    const parsed = [];
    for (const candidate of candidates) {
      try {
        const json = JSON.parse(candidate);
        if (json && typeof json === "object") {
          parsed.push(json);
        }
      } catch (e) {
        continue;
      }
    }
    return parsed;
  }
  readNestedString(value, pathParts) {
    let current = value;
    for (const part of pathParts) {
      if (!current || typeof current !== "object" || !(part in current)) {
        return null;
      }
      current = current[part];
    }
    return typeof current === "string" ? current : null;
  }
  async ensureDreaminaOutputLocation(canvasFile) {
    var _a, _b;
    const canvasDir = (_b = (_a = canvasFile.parent) == null ? void 0 : _a.path) != null ? _b : "";
    const requestedDir = this.settings.dreaminaOutputDir.trim() || DEFAULT_SETTINGS.dreaminaOutputDir;
    const vaultDir = (0, import_obsidian.normalizePath)(canvasDir ? `${canvasDir}/${requestedDir}` : requestedDir);
    await this.ensureVaultFolder(vaultDir);
    const absoluteDir = this.getVaultAbsolutePath(vaultDir);
    if (!absoluteDir) {
      throw new Error("\u65E0\u6CD5\u89E3\u6790 Vault \u672C\u5730\u8DEF\u5F84\uFF0C\u4E0D\u80FD\u4E0B\u8F7D Dreamina \u89C6\u9891\u6587\u4EF6\u3002");
    }
    return {
      absoluteDir,
      vaultDir
    };
  }
  async ensureVaultFolder(folderPath) {
    const normalized = (0, import_obsidian.normalizePath)(folderPath);
    const existing = this.app.vault.getAbstractFileByPath(normalized);
    if (existing) {
      return;
    }
    const segments = normalized.split("/").filter((segment) => segment.length > 0);
    let current = "";
    for (const segment of segments) {
      current = current ? `${current}/${segment}` : segment;
      if (!this.app.vault.getAbstractFileByPath(current)) {
        await this.app.vault.createFolder(current);
      }
    }
  }
  async findLatestVideoAsset(downloadDir, vaultDir) {
    var _a;
    const adapter = this.app.vault.adapter;
    const files = await adapter.list(vaultDir).catch(() => ({ files: [] }));
    const videoFiles = files.files.filter((filePath) => this.isVideoPath(filePath));
    if (videoFiles.length === 0) {
      return null;
    }
    let bestPath = null;
    let bestMtime = -1;
    for (const filePath of videoFiles) {
      const stat = await adapter.stat(filePath).catch(() => null);
      const mtime = (_a = stat == null ? void 0 : stat.mtime) != null ? _a : 0;
      if (mtime > bestMtime) {
        bestMtime = mtime;
        bestPath = filePath;
      }
    }
    if (!bestPath) {
      return null;
    }
    const absolutePath = path.join(downloadDir, path.basename(bestPath));
    return {
      vaultPath: bestPath,
      absolutePath
    };
  }
  getVaultBasePath() {
    const adapter = this.app.vault.adapter;
    return typeof adapter.getBasePath === "function" ? adapter.getBasePath() : null;
  }
  getVaultAbsolutePath(vaultPath) {
    const basePath = this.getVaultBasePath();
    if (!basePath) {
      return null;
    }
    return path.join(basePath, vaultPath);
  }
  isVideoPath(filePath) {
    var _a;
    const extension = (_a = filePath.split(".").pop()) == null ? void 0 : _a.toLowerCase();
    return extension ? VIDEO_EXTENSIONS.has(extension) : false;
  }
  sleep(ms) {
    return new Promise((resolve) => window.setTimeout(resolve, ms));
  }
  createVideoFileNode(canvas, anchorNode, videoPath) {
    const pos = {
      x: anchorNode.x + anchorNode.width + 80,
      y: anchorNode.y + anchorNode.height + 80
    };
    const size = { width: 420, height: 260 };
    if (canvas.createFileNode) {
      return canvas.createFileNode({
        pos,
        size,
        file: videoPath,
        subtype: "video",
        focus: false
      });
    }
    const id = this.createId();
    const data = canvas.getData();
    const nodeData = {
      id,
      type: "file",
      file: videoPath,
      subtype: "video",
      x: pos.x,
      y: pos.y,
      width: size.width,
      height: size.height
    };
    if (canvas.setData) {
      canvas.setData({
        ...data,
        nodes: [...data.nodes, nodeData]
      });
    }
    const runtimeNode = canvas.nodes.get(id);
    if (runtimeNode) {
      return runtimeNode;
    }
    throw new Error("\u89C6\u9891\u6587\u4EF6\u5DF2\u5199\u5165 vault\uFF0C\u4F46\u5F53\u524D Canvas \u8FD0\u884C\u65F6\u4E0D\u652F\u6301\u521B\u5EFA\u6587\u4EF6\u8282\u70B9\u3002");
  }
  createPromptTextNode(canvas, anchorNode, prompt, variant = "generated", historyEntries, meta) {
    var _a, _b, _c;
    const width = 420;
    const height = Math.max(180, Math.min(520, Math.ceil(prompt.length / 24) * 24));
    const pos = anchorNode ? {
      x: variant === "revision" ? anchorNode.x : anchorNode.x + anchorNode.width + 80,
      y: variant === "revision" ? anchorNode.y + anchorNode.height + 80 : anchorNode.y
    } : {
      x: 0,
      y: 0
    };
    const textNode = canvas.createTextNode({
      pos,
      size: { width, height },
      text: prompt,
      focus: false
    });
    textNode.setData({
      ...textNode.getData(),
      text: prompt,
      color: "4",
      aiShotVideoPromptMeta: {
        history: historyEntries != null ? historyEntries : [],
        mode: meta == null ? void 0 : meta.mode,
        sourceNodeIds: (_a = meta == null ? void 0 : meta.sourceNodeIds) != null ? _a : [],
        sourceGroupId: (_b = meta == null ? void 0 : meta.sourceGroupId) != null ? _b : null,
        parentPromptNodeId: (_c = meta == null ? void 0 : meta.parentPromptNodeId) != null ? _c : null,
        origin: meta == null ? void 0 : meta.origin
      }
    });
    return textNode;
  }
  requestCanvasSave(canvas) {
    var _a, _b, _c;
    (_a = canvas.requestSave) == null ? void 0 : _a.call(canvas);
    (_c = (_b = canvas.view) == null ? void 0 : _b.requestSave) == null ? void 0 : _c.call(_b);
  }
  filterNodesBySelection(nodes, selectedNodeIds) {
    if (!selectedNodeIds || selectedNodeIds.size === 0) {
      return nodes;
    }
    return nodes.filter((node) => selectedNodeIds.has(node.id));
  }
  resolveScopedNodes(nodes, selectedNodeIds, anchorData, neighborMap) {
    const targetGroup = this.findTargetGroupNode(nodes, selectedNodeIds, anchorData);
    if (targetGroup) {
      return nodes.filter((node) => this.isNodeInsideGroup(node, targetGroup) && node.id !== targetGroup.id);
    }
    let scopeIds;
    if (anchorData == null ? void 0 : anchorData.id) {
      const componentIds = this.collectConnectedNodeIds(anchorData.id, neighborMap);
      componentIds.add(anchorData.id);
      scopeIds = componentIds;
    } else if (selectedNodeIds.size === 1) {
      const firstId = [...selectedNodeIds][0];
      const componentIds = this.collectConnectedNodeIds(firstId, neighborMap);
      componentIds.add(firstId);
      scopeIds = componentIds;
    } else if (selectedNodeIds.size > 1) {
      scopeIds = selectedNodeIds;
    }
    return this.filterNodesBySelection(nodes, scopeIds);
  }
  findTargetGroupNode(nodes, selectedNodeIds, anchorData) {
    const groupNodes = nodes.filter((node) => node.type === "group");
    if (groupNodes.length === 0) {
      return null;
    }
    const explicitlySelectedGroup = groupNodes.find((group) => selectedNodeIds.has(group.id));
    if (explicitlySelectedGroup) {
      return explicitlySelectedGroup;
    }
    const candidateNodes = nodes.filter((node) => selectedNodeIds.has(node.id));
    if (candidateNodes.length > 0) {
      return this.findSmallestContainingGroup(candidateNodes, groupNodes);
    }
    if (anchorData) {
      return this.findSmallestContainingGroup([anchorData], groupNodes);
    }
    return null;
  }
  findSmallestContainingGroup(candidateNodes, groupNodes) {
    const matchingGroups = groupNodes.filter((group) => candidateNodes.every((node) => this.isNodeInsideGroup(node, group)));
    if (matchingGroups.length === 0) {
      return null;
    }
    return matchingGroups.sort((left, right) => left.width * left.height - right.width * right.height)[0];
  }
  isNodeInsideGroup(node, group) {
    if (node.id === group.id) {
      return true;
    }
    const nodeCenterX = node.x + node.width / 2;
    const nodeCenterY = node.y + node.height / 2;
    return nodeCenterX >= group.x && nodeCenterX <= group.x + group.width && nodeCenterY >= group.y && nodeCenterY <= group.y + group.height;
  }
  buildNeighborMap(edges) {
    var _a, _b;
    const map = /* @__PURE__ */ new Map();
    for (const edge of edges) {
      if (!map.has(edge.fromNode)) {
        map.set(edge.fromNode, /* @__PURE__ */ new Set());
      }
      if (!map.has(edge.toNode)) {
        map.set(edge.toNode, /* @__PURE__ */ new Set());
      }
      (_a = map.get(edge.fromNode)) == null ? void 0 : _a.add(edge.toNode);
      (_b = map.get(edge.toNode)) == null ? void 0 : _b.add(edge.fromNode);
    }
    return map;
  }
  getSelectedCanvasNodeIds(activeLeaf) {
    const selection = this.getCanvasSelection(activeLeaf);
    if (!(selection == null ? void 0 : selection.values)) {
      return void 0;
    }
    const ids = /* @__PURE__ */ new Set();
    for (const item of selection.values()) {
      if (typeof (item == null ? void 0 : item.id) === "string" && item.id.length > 0) {
        ids.add(item.id);
      }
    }
    return ids.size > 0 ? ids : void 0;
  }
  getCanvasSelection(activeLeaf) {
    var _a;
    if (!activeLeaf) {
      return void 0;
    }
    const view = activeLeaf.view;
    return (_a = view == null ? void 0 : view.canvas) == null ? void 0 : _a.selection;
  }
  findConnectedTextNodeInComponent(imageNode, textNodes, neighborMap) {
    const connectedIds = this.collectConnectedNodeIds(imageNode.id, neighborMap);
    if (connectedIds.size === 0) {
      return null;
    }
    const connectedTextNodes = textNodes.filter((textNode) => connectedIds.has(textNode.id));
    if (connectedTextNodes.length === 0) {
      return null;
    }
    return this.findNearestTextNode(imageNode, connectedTextNodes);
  }
  collectConnectedNodeIds(startNodeId, neighborMap) {
    const visited = /* @__PURE__ */ new Set();
    const queue = [startNodeId];
    while (queue.length > 0) {
      const current = queue.shift();
      if (!current || visited.has(current)) {
        continue;
      }
      visited.add(current);
      const neighbors = neighborMap.get(current);
      if (!neighbors) {
        continue;
      }
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor);
        }
      }
    }
    visited.delete(startNodeId);
    return visited;
  }
  findNearestTextNode(imageNode, textNodes) {
    if (textNodes.length === 0) {
      return null;
    }
    let bestNode = null;
    let bestDistance = Number.POSITIVE_INFINITY;
    for (const textNode of textNodes) {
      const distance = this.distanceBetween(imageNode, textNode);
      if (distance < bestDistance) {
        bestDistance = distance;
        bestNode = textNode;
      }
    }
    return bestNode;
  }
  distanceBetween(a, b) {
    const ax = a.x + a.width / 2;
    const ay = a.y + a.height / 2;
    const bx = b.x + b.width / 2;
    const by = b.y + b.height / 2;
    return Math.hypot(ax - bx, ay - by);
  }
  resolveImageDisplayPath(canvasFile, imagePath) {
    var _a, _b;
    const normalized = imagePath.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
    const directMatch = this.app.vault.getAbstractFileByPath(normalized);
    if (directMatch instanceof import_obsidian.TFile) {
      return directMatch.path;
    }
    const baseDir = (_b = (_a = canvasFile.parent) == null ? void 0 : _a.path) != null ? _b : "";
    const combined = `${baseDir ? `${baseDir}/` : ""}${imagePath}`.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
    const relativeMatch = this.app.vault.getAbstractFileByPath(combined);
    if (relativeMatch instanceof import_obsidian.TFile) {
      return relativeMatch.path;
    }
    return imagePath;
  }
  isImagePath(path2) {
    var _a;
    const extension = (_a = path2.split(".").pop()) == null ? void 0 : _a.toLowerCase();
    return extension ? IMAGE_EXTENSIONS.has(extension) : false;
  }
  replaceTemplateValue(template, token, value) {
    return template.split(token).join(value);
  }
  resolvePromptRevisionContext(canvas) {
    const selectedNodes = Array.from(canvas.selection.values());
    const textNodes = selectedNodes.filter((node) => node.getData().type === "text");
    const promptNode = textNodes.find((node) => this.isGeneratedPromptNode(node.getData()));
    if (!promptNode) {
      return null;
    }
    const feedbackTexts = textNodes.filter((node) => node !== promptNode).map((node) => {
      var _a;
      return ((_a = node.getData().text) != null ? _a : "").trim();
    }).filter((text) => text.length > 0);
    if (feedbackTexts.length === 0) {
      return null;
    }
    return {
      promptNode,
      feedbackText: feedbackTexts.join("\n\n")
    };
  }
  schedulePromptArchive(node) {
    if (!this.isGeneratedPromptNode(node.getData())) {
      return;
    }
    const nodeId = node.id;
    if (!nodeId) {
      return;
    }
    const existingTimer = this.archiveTimers.get(nodeId);
    if (existingTimer) {
      window.clearTimeout(existingTimer);
    }
    const timer = window.setTimeout(() => {
      this.archiveTimers.delete(nodeId);
      this.archivePromptNodeIfNeeded(node);
    }, HISTORY_ARCHIVE_DEBOUNCE_MS);
    this.archiveTimers.set(nodeId, timer);
  }
  archivePromptNodeIfNeeded(node) {
    var _a;
    const data = node.getData();
    if (data.type !== "text") {
      return;
    }
    const currentPrompt = this.stripPromptNodeHeader(data.text);
    if (!currentPrompt) {
      return;
    }
    const nextHistory = this.buildPromptHistoryEntries(
      currentPrompt,
      "\u624B\u52A8\u4FEE\u6539",
      this.getPromptNodeHistoryEntries(node)
    );
    if (nextHistory.length === this.getPromptNodeHistoryEntries(node).length) {
      return;
    }
    node.setData({
      ...data,
      aiShotVideoPromptMeta: {
        ...(_a = this.getPromptNodeMeta(node)) != null ? _a : {},
        history: nextHistory
      }
    });
  }
  linkPromptNodes(canvas, fromNode, toNode, variant) {
    var _a, _b;
    if (!fromNode.id || !toNode.id) {
      return;
    }
    const edgeId = `ai-shot-prompt-edge-${fromNode.id}-${toNode.id}`;
    if ((_a = canvas.edges) == null ? void 0 : _a.has(edgeId)) {
      return;
    }
    const edge = variant === "revision" ? {
      id: edgeId,
      fromNode: fromNode.id,
      fromSide: "bottom",
      fromFloating: true,
      toNode: toNode.id,
      toSide: "top",
      toFloating: true
    } : {
      id: edgeId,
      fromNode: fromNode.id,
      fromSide: "right",
      fromFloating: true,
      toNode: toNode.id,
      toSide: "left",
      toFloating: true
    };
    try {
      if (canvas.addEdge) {
        canvas.addEdge(edge);
        return;
      }
    } catch (error) {
      console.warn("Failed to link prompt nodes via addEdge, falling back to setData.", error);
    }
    try {
      const data = canvas.getData();
      const nextEdges = [...(_b = data.edges) != null ? _b : []];
      if (!nextEdges.some((item) => item.id === edgeId)) {
        nextEdges.push(edge);
      }
      if (canvas.setData) {
        canvas.setData({
          ...data,
          edges: nextEdges
        });
      }
    } catch (error) {
      console.warn("Failed to link prompt nodes.", error);
    }
  }
  getPromptNodeHistoryEntries(promptNode) {
    var _a;
    const data = promptNode.getData();
    return Array.isArray((_a = data.aiShotVideoPromptMeta) == null ? void 0 : _a.history) ? data.aiShotVideoPromptMeta.history : [];
  }
  getPromptNodeMeta(promptNode) {
    var _a;
    const data = promptNode.getData();
    return (_a = data.aiShotVideoPromptMeta) != null ? _a : null;
  }
  buildPromptHistoryEntries(prompt, label, existingEntries = [], favorite = false) {
    const trimmedPrompt = prompt.trim();
    const nextEntries = existingEntries.slice();
    const lastEntry = nextEntries[nextEntries.length - 1];
    if ((lastEntry == null ? void 0 : lastEntry.prompt) === trimmedPrompt) {
      return nextEntries;
    }
    nextEntries.push({
      id: this.createId(),
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      label,
      prompt: trimmedPrompt,
      favorite
    });
    return nextEntries;
  }
  createId() {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }
  openPromptHistoryModal(canvas, promptNode) {
    new PromptHistoryModal(this.app, {
      canvas,
      promptNode,
      entries: this.getPromptNodeHistoryEntries(promptNode),
      onRestore: (entry) => {
        var _a, _b, _c;
        const restoredNode = this.createPromptTextNode(
          canvas,
          promptNode,
          this.formatPromptNodeText(entry.prompt),
          "revision",
          this.buildPromptHistoryEntries(
            entry.prompt,
            `\u4ECE\u5386\u53F2\u6062\u590D\uFF1A${entry.label}`,
            this.getPromptNodeHistoryEntries(promptNode),
            (_a = entry.favorite) != null ? _a : false
          ),
          {
            ...(_b = this.getPromptNodeMeta(promptNode)) != null ? _b : {},
            parentPromptNodeId: (_c = promptNode.id) != null ? _c : null,
            origin: "restored"
          }
        );
        this.linkPromptNodes(canvas, promptNode, restoredNode, "revision");
        this.requestCanvasSave(canvas);
        new import_obsidian.Notice("\u5DF2\u4ECE\u5386\u53F2\u6062\u590D\u4E3A\u65B0 prompt \u8282\u70B9\u3002");
      },
      onUpdateEntries: (entries) => {
        var _a;
        const data = promptNode.getData();
        promptNode.setData({
          ...data,
          aiShotVideoPromptMeta: {
            ...(_a = this.getPromptNodeMeta(promptNode)) != null ? _a : {},
            history: entries
          }
        });
        this.requestCanvasSave(canvas);
      }
    }).open();
  }
  formatPromptNodeText(prompt) {
    return `${PROMPT_NODE_HEADER}
${prompt.trim()}`;
  }
  formatImageReversePromptNodeText(prompt) {
    return `${IMAGE_REVERSE_PROMPT_NODE_HEADER}
${prompt.trim()}`;
  }
  stripPromptNodeHeader(text) {
    return text.replace(new RegExp(`^${this.escapeRegExp(PROMPT_NODE_HEADER)}\\s*`), "").trim();
  }
  getTextNodeRole(node) {
    const raw = node.text.trim();
    if (!raw) {
      return "unknown";
    }
    const dialoguePrefix = /^(?:台词|对白|dialogue)\s*[:：]/i;
    const directionPrefix = /^(?:(?:镜头|shot)\s*\d*|讲戏|导演讲戏|脚本|分镜|动作|note|script)\s*[:：]/i;
    const hasDialoguePrefix = dialoguePrefix.test(raw);
    const hasDirectionPrefix = directionPrefix.test(raw);
    const hasQuotedDialogue = /[“"「『][^”"」』]+[”"」』]/.test(raw);
    if (hasDialoguePrefix && hasDirectionPrefix) {
      return "mixed";
    }
    if (hasDialoguePrefix) {
      return "dialogue";
    }
    if (hasDirectionPrefix) {
      return "direction";
    }
    if (hasQuotedDialogue && raw.length < 80) {
      return "dialogue";
    }
    if (hasQuotedDialogue) {
      return "mixed";
    }
    return "unknown";
  }
  extractTextContext(textNodes) {
    var _a, _b;
    const dialogueBlocks = [];
    const directionBlocks = [];
    for (const node of textNodes) {
      const raw = node.text.trim();
      if (!raw) {
        continue;
      }
      const role = this.getTextNodeRole(node);
      const normalized = raw.replace(/^(?:(?:镜头|shot)\s*\d*|讲戏|导演讲戏|脚本|分镜|动作|note|script)\s*[:：]\s*/i, "").replace(/^(?:台词|对白|dialogue)\s*[:：]\s*/i, "");
      const dialogueMatches = (_a = raw.match(/(?:台词|对白)[:：]\s*([\s\S]+)/g)) != null ? _a : [];
      const quotedLines = (_b = raw.match(/[“"「『][^”"」』]+[”"」』]/g)) != null ? _b : [];
      const dialogueParts = [
        ...dialogueMatches.map((item) => item.replace(/^(?:台词|对白)\s*[:：]\s*/i, "").trim()),
        ...quotedLines.map((item) => item.trim())
      ].unique();
      if (role === "dialogue" || role === "mixed" || dialogueParts.length > 0) {
        dialogueBlocks.push(...dialogueParts);
      }
      if (role !== "dialogue") {
        directionBlocks.push(normalized.trim() || raw);
      }
    }
    return {
      direction: directionBlocks.unique().join("\n\n").trim(),
      dialogue: dialogueBlocks.unique().join("\n").trim()
    };
  }
  escapeRegExp(value) {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }
  arrayBufferToBase64(buffer) {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const chunkSize = 32768;
    for (let index = 0; index < bytes.length; index += chunkSize) {
      const chunk = bytes.subarray(index, index + chunkSize);
      binary += String.fromCharCode(...chunk);
    }
    return btoa(binary);
  }
  getMimeType(path2) {
    var _a;
    const extension = (_a = path2.split(".").pop()) == null ? void 0 : _a.toLowerCase();
    switch (extension) {
      case "png":
        return "image/png";
      case "jpg":
      case "jpeg":
        return "image/jpeg";
      case "webp":
        return "image/webp";
      case "gif":
        return "image/gif";
      case "bmp":
        return "image/bmp";
      case "svg":
        return "image/svg+xml";
      default:
        return "application/octet-stream";
    }
  }
  async prepareGeminiImagePayload(imageFile) {
    const originalBuffer = await this.app.vault.readBinary(imageFile);
    const optimized = await this.optimizeImageForUpload(originalBuffer, imageFile.path);
    if (optimized) {
      return optimized;
    }
    return {
      data: this.arrayBufferToBase64(originalBuffer),
      mimeType: this.getMimeType(imageFile.path)
    };
  }
  async prepareGeminiImagePayloads(imageNodes, canvasFile) {
    const payloads = [];
    for (const imageNode of imageNodes) {
      const imagePath = this.resolveImageDisplayPath(canvasFile, imageNode.file);
      const imageFile = this.app.vault.getFileByPath(imagePath);
      if (!imageFile) {
        continue;
      }
      const payload = await this.prepareGeminiImagePayload(imageFile);
      payloads.push({
        ...payload,
        path: imageFile.path
      });
    }
    return payloads;
  }
  async optimizeImageForUpload(buffer, path2) {
    const mimeType = this.getMimeType(path2);
    if (!mimeType.startsWith("image/") || mimeType === "image/svg+xml") {
      return null;
    }
    const image = await this.loadImageElement(buffer, mimeType);
    const maxDimension = Math.max(256, this.settings.imageMaxDimension);
    const largestSide = Math.max(image.naturalWidth, image.naturalHeight);
    const scale = largestSide > maxDimension ? maxDimension / largestSide : 1;
    const targetWidth = Math.max(1, Math.round(image.naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(image.naturalHeight * scale));
    if (scale >= 1 && buffer.byteLength <= 15e5) {
      return null;
    }
    const canvas = document.createElement("canvas");
    canvas.width = targetWidth;
    canvas.height = targetHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      return null;
    }
    ctx.drawImage(image, 0, 0, targetWidth, targetHeight);
    const blob = await new Promise((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", this.settings.imageJpegQuality);
    });
    if (!blob) {
      return null;
    }
    const optimizedBuffer = await blob.arrayBuffer();
    return {
      data: this.arrayBufferToBase64(optimizedBuffer),
      mimeType: "image/jpeg"
    };
  }
  async loadImageElement(buffer, mimeType) {
    const blob = new Blob([buffer], { type: mimeType });
    const url = URL.createObjectURL(blob);
    try {
      const image = new Image();
      image.decoding = "async";
      await new Promise((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("\u56FE\u7247\u89E3\u7801\u5931\u8D25\u3002"));
        image.src = url;
      });
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }
  findCopyableImageNode() {
    var _a;
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      return null;
    }
    const imageNodes = this.getSelectedImageNodes(canvas);
    return (_a = imageNodes[0]) != null ? _a : null;
  }
  getSelectedImageNodes(canvas) {
    return Array.from(canvas.selection.values()).filter((node) => {
      const data = node.getData();
      if (data.type !== "file") {
        return false;
      }
      const file = data.file;
      return typeof file === "string" && this.isImagePath(file);
    });
  }
  resolveImageFileFromNode(node) {
    const data = node.getData();
    if (data.type !== "file") {
      return null;
    }
    const filePath = data.file;
    if (typeof filePath !== "string" || !this.isImagePath(filePath)) {
      return null;
    }
    const canvasFile = this.app.workspace.getActiveFile();
    if (!canvasFile) {
      return null;
    }
    const resolvedPath = this.resolveImageDisplayPath(canvasFile, filePath);
    const file = this.app.vault.getFileByPath(resolvedPath);
    return file != null ? file : null;
  }
  async copyImageNodeToClipboard(node) {
    const imageFile = this.resolveImageFileFromNode(node);
    if (!imageFile) {
      new import_obsidian.Notice("\u672A\u627E\u5230\u8BE5\u8282\u70B9\u5BF9\u5E94\u7684\u56FE\u7247\u6587\u4EF6\u3002");
      return;
    }
    try {
      const buffer = await this.app.vault.readBinary(imageFile);
      const mimeType = this.getMimeType(imageFile.path);
      const pngBlob = await this.ensurePngBlob(buffer, mimeType);
      await navigator.clipboard.write([new ClipboardItem({ "image/png": pngBlob })]);
      new import_obsidian.Notice(`\u5DF2\u590D\u5236\u56FE\u7247\u5230\u526A\u8D34\u677F\uFF1A${imageFile.name}`);
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "\u590D\u5236\u56FE\u7247\u5931\u8D25\u3002";
      new import_obsidian.Notice(message);
    }
  }
  async ensurePngBlob(buffer, mimeType) {
    if (mimeType === "image/png") {
      return new Blob([buffer], { type: "image/png" });
    }
    const image = await this.loadImageElement(buffer, mimeType);
    const canvasEl = document.createElement("canvas");
    canvasEl.width = Math.max(1, image.naturalWidth);
    canvasEl.height = Math.max(1, image.naturalHeight);
    const ctx = canvasEl.getContext("2d");
    if (!ctx) {
      throw new Error("\u65E0\u6CD5\u521B\u5EFA\u753B\u5E03\u4E0A\u4E0B\u6587\u3002");
    }
    ctx.drawImage(image, 0, 0);
    const blob = await new Promise((resolve) => {
      canvasEl.toBlob(resolve, "image/png");
    });
    if (!blob) {
      throw new Error("\u56FE\u7247\u8F6C\u7801\u4E3A PNG \u5931\u8D25\u3002");
    }
    return blob;
  }
};
var AiShotVideoPromptSettingTab = class extends import_obsidian.PluginSettingTab {
  constructor(app, plugin) {
    super(app, plugin);
    this.plugin = plugin;
  }
  display() {
    const { containerEl } = this;
    containerEl.empty();
    containerEl.createEl("h2", { text: "AI Shot Video Prompt" });
    new import_obsidian.Setting(containerEl).setName("Gemini API key").setDesc("\u7528\u4E8E\u8C03\u7528 Google Gemini \u7684 API Key\u3002\u8F93\u5165\u540E\u4F1A\u4EE5\u9690\u85CF\u5F62\u5F0F\u663E\u793A\u3002").addText((text) => {
      text.setPlaceholder("AIza...").setValue(this.plugin.settings.geminiApiKey).onChange(async (value) => {
        this.plugin.settings.geminiApiKey = value.trim();
        await this.plugin.saveSettings();
      });
      text.inputEl.type = "password";
    });
    new import_obsidian.Setting(containerEl).setName("Gemini model").setDesc("\u9ED8\u8BA4\u4F7F\u7528 gemini-3-flash-preview\u3002").addText(
      (text) => text.setPlaceholder(DEFAULT_SETTINGS.geminiModel).setValue(this.plugin.settings.geminiModel).onChange(async (value) => {
        this.plugin.settings.geminiModel = value.trim() || DEFAULT_SETTINGS.geminiModel;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Gemini endpoint").setDesc("\u4E00\u822C\u4E0D\u9700\u8981\u4FEE\u6539\u3002").addText(
      (text) => text.setPlaceholder(DEFAULT_SETTINGS.geminiEndpoint).setValue(this.plugin.settings.geminiEndpoint).onChange(async (value) => {
        this.plugin.settings.geminiEndpoint = value.trim() || DEFAULT_SETTINGS.geminiEndpoint;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Global style direction").setDesc("\u7C7B\u4F3C\u7F51\u9875\u7248\u91CC\u7684\u5168\u5C40\u98CE\u683C\u5907\u6CE8\uFF0C\u4F1A\u53C2\u4E0E\u751F\u6210\u548C\u4FEE\u8BA2\u3002").addTextArea((text) => {
      text.setPlaceholder("\u4F8B\u5982\uFF1A\u504F\u5199\u5B9E\u53F2\u8BD7\u611F\uFF0C\u51B7\u8272\u8C03\uFF0C\u514B\u5236\u8FD0\u955C\uFF0C\u907F\u514D\u5938\u5F20\u8868\u6F14\u3002").setValue(this.plugin.settings.globalDirection).onChange(async (value) => {
        this.plugin.settings.globalDirection = value.trim();
        await this.plugin.saveSettings();
      });
      text.inputEl.rows = 4;
    });
    new import_obsidian.Setting(containerEl).setName("Upload max dimension").setDesc("\u4E0A\u4F20\u5230 Gemini \u524D\uFF0C\u56FE\u7247\u6700\u957F\u8FB9\u4F1A\u7F29\u5230\u8FD9\u4E2A\u5C3A\u5BF8\u4EE5\u5185\u3002").addText(
      (text) => text.setPlaceholder(String(DEFAULT_SETTINGS.imageMaxDimension)).setValue(String(this.plugin.settings.imageMaxDimension)).onChange(async (value) => {
        const parsed = Number.parseInt(value, 10);
        this.plugin.settings.imageMaxDimension = Number.isFinite(parsed) ? Math.max(256, parsed) : DEFAULT_SETTINGS.imageMaxDimension;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("JPEG quality").setDesc("\u56FE\u7247\u538B\u7F29\u8D28\u91CF\uFF0C\u8303\u56F4 0.1 \u5230 1\u3002").addText(
      (text) => text.setPlaceholder(String(DEFAULT_SETTINGS.imageJpegQuality)).setValue(String(this.plugin.settings.imageJpegQuality)).onChange(async (value) => {
        const parsed = Number.parseFloat(value);
        this.plugin.settings.imageJpegQuality = Number.isFinite(parsed) ? Math.min(1, Math.max(0.1, parsed)) : DEFAULT_SETTINGS.imageJpegQuality;
        await this.plugin.saveSettings();
      })
    );
    containerEl.createEl("h3", { text: "Dreamina \u89C6\u9891\u751F\u6210" });
    new import_obsidian.Setting(containerEl).setName("Dreamina CLI path").setDesc("\u9ED8\u8BA4\u662F dreamina\u3002\u4F60\u4E5F\u53EF\u4EE5\u586B\u7EDD\u5BF9\u8DEF\u5F84\u3002").addText(
      (text) => text.setPlaceholder(DEFAULT_SETTINGS.dreaminaCliPath).setValue(this.plugin.settings.dreaminaCliPath).onChange(async (value) => {
        this.plugin.settings.dreaminaCliPath = value.trim() || DEFAULT_SETTINGS.dreaminaCliPath;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Dreamina output folder").setDesc("\u89C6\u9891\u4F1A\u4FDD\u5B58\u5230\u5F53\u524D canvas \u540C\u7EA7\u76EE\u5F55\u4E0B\u7684\u8FD9\u4E2A\u5B50\u76EE\u5F55\u3002").addText(
      (text) => text.setPlaceholder(DEFAULT_SETTINGS.dreaminaOutputDir).setValue(this.plugin.settings.dreaminaOutputDir).onChange(async (value) => {
        this.plugin.settings.dreaminaOutputDir = value.trim() || DEFAULT_SETTINGS.dreaminaOutputDir;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Dreamina default duration").setDesc("\u9ED8\u8BA4\u89C6\u9891\u65F6\u957F\uFF0C\u6587\u751F\u548C\u5355\u56FE\u751F\u89C6\u9891\u90FD\u4F1A\u7528\u5230\u3002").addText(
      (text) => text.setPlaceholder(String(DEFAULT_SETTINGS.dreaminaDefaultDuration)).setValue(String(this.plugin.settings.dreaminaDefaultDuration)).onChange(async (value) => {
        const parsed = Number.parseInt(value, 10);
        this.plugin.settings.dreaminaDefaultDuration = Number.isFinite(parsed) ? Math.min(15, Math.max(4, parsed)) : DEFAULT_SETTINGS.dreaminaDefaultDuration;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Text-to-video ratio").setDesc("\u53EA\u5BF9\u6CA1\u6709\u53C2\u8003\u56FE\u7684\u7EAF\u6587\u751F\u89C6\u9891\u751F\u6548\u3002").addText(
      (text) => text.setPlaceholder(DEFAULT_SETTINGS.dreaminaText2VideoRatio).setValue(this.plugin.settings.dreaminaText2VideoRatio).onChange(async (value) => {
        this.plugin.settings.dreaminaText2VideoRatio = value.trim() || DEFAULT_SETTINGS.dreaminaText2VideoRatio;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Text-to-video model").setDesc("\u9ED8\u8BA4\u7528 seedance2.0fast\u3002\u53EA\u5BF9\u7EAF\u6587\u751F\u89C6\u9891\u751F\u6548\u3002").addText(
      (text) => text.setPlaceholder(DEFAULT_SETTINGS.dreaminaText2VideoModel).setValue(this.plugin.settings.dreaminaText2VideoModel).onChange(async (value) => {
        this.plugin.settings.dreaminaText2VideoModel = value.trim() || DEFAULT_SETTINGS.dreaminaText2VideoModel;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Dreamina poll interval (ms)").setDesc("\u8F6E\u8BE2\u67E5\u8BE2\u4EFB\u52A1\u7ED3\u679C\u7684\u65F6\u95F4\u95F4\u9694\u3002").addText(
      (text) => text.setPlaceholder(String(DEFAULT_SETTINGS.dreaminaPollIntervalMs)).setValue(String(this.plugin.settings.dreaminaPollIntervalMs)).onChange(async (value) => {
        const parsed = Number.parseInt(value, 10);
        this.plugin.settings.dreaminaPollIntervalMs = Number.isFinite(parsed) ? Math.max(1e3, parsed) : DEFAULT_SETTINGS.dreaminaPollIntervalMs;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Dreamina poll timeout (sec)").setDesc("\u8D85\u8FC7\u8FD9\u4E2A\u65F6\u95F4\u8FD8\u6CA1\u5B8C\u6210\uFF0C\u5C31\u505C\u6B62\u7B49\u5F85\u3002").addText(
      (text) => text.setPlaceholder(String(DEFAULT_SETTINGS.dreaminaPollTimeoutSec)).setValue(String(this.plugin.settings.dreaminaPollTimeoutSec)).onChange(async (value) => {
        const parsed = Number.parseInt(value, 10);
        this.plugin.settings.dreaminaPollTimeoutSec = Number.isFinite(parsed) ? Math.max(30, parsed) : DEFAULT_SETTINGS.dreaminaPollTimeoutSec;
        await this.plugin.saveSettings();
      })
    );
    new import_obsidian.Setting(containerEl).setName("Prompt template").setDesc("\u53EF\u7528\u53D8\u91CF: {{image}} \u548C {{direction}}\u3002").addTextArea((text) => {
      text.setPlaceholder(DEFAULT_SETTINGS.promptTemplate).setValue(this.plugin.settings.promptTemplate).onChange(async (value) => {
        this.plugin.settings.promptTemplate = value.trim() || DEFAULT_SETTINGS.promptTemplate;
        await this.plugin.saveSettings();
      });
      text.inputEl.rows = 14;
      text.inputEl.addClass("ai-shot-video-prompt__template");
    });
    new import_obsidian.Setting(containerEl).setName("Prompt suffix").setDesc("\u7EDF\u4E00\u8FFD\u52A0\u5728\u6BCF\u6761\u63D0\u793A\u8BCD\u672B\u5C3E\u7684\u98CE\u683C\u7EA6\u675F\u3002").addTextArea((text) => {
      text.setPlaceholder(DEFAULT_SETTINGS.suffix).setValue(this.plugin.settings.suffix).onChange(async (value) => {
        this.plugin.settings.suffix = value.trim() || DEFAULT_SETTINGS.suffix;
        await this.plugin.saveSettings();
      });
      text.inputEl.rows = 4;
    });
    containerEl.createEl("p", {
      cls: "ai-shot-video-prompt__hint",
      text: "\u5F53\u524D\u7248\u672C\u9ED8\u8BA4\u4F18\u5148\u6309\u8FDE\u7EBF\u5339\u914D\u56FE\u7247\u548C\u6587\u672C\uFF1B\u6CA1\u6709\u8FDE\u7EBF\u65F6\uFF0C\u9000\u56DE\u5230\u6309\u7A7A\u95F4\u8DDD\u79BB\u6700\u8FD1\u7684\u6587\u672C\u8282\u70B9\u914D\u5BF9\u3002\u4F7F\u7528 Dreamina \u524D\u8BF7\u5148\u5728\u7CFB\u7EDF\u91CC\u5B8C\u6210 dreamina login\u3002"
    });
  }
};
var PromptHistoryModal = class extends import_obsidian.Modal {
  constructor(app, input) {
    super(app);
    this.canvas = input.canvas;
    this.promptNode = input.promptNode;
    this.entries = input.entries;
    this.onRestore = input.onRestore;
    this.onUpdateEntries = input.onUpdateEntries;
  }
  onOpen() {
    void this.canvas;
    void this.promptNode;
    this.setTitle("\u63D0\u793A\u8BCD\u5386\u53F2");
    this.render();
  }
  render() {
    this.contentEl.empty();
    if (this.entries.length === 0) {
      this.contentEl.createEl("p", { text: "\u8FD9\u4E2A prompt \u8282\u70B9\u8FD8\u6CA1\u6709\u5386\u53F2\u8BB0\u5F55\u3002" });
      return;
    }
    const listEl = this.contentEl.createDiv({ cls: "ai-shot-video-prompt__history-list" });
    [...this.entries].reverse().forEach((entry) => {
      const itemEl = listEl.createDiv({ cls: "ai-shot-video-prompt__history-item" });
      itemEl.createEl("h4", {
        text: `${entry.favorite ? "\u2605 " : ""}${entry.label} \xB7 ${new Date(entry.createdAt).toLocaleString()}`
      });
      itemEl.createEl("pre", {
        text: entry.prompt
      });
      const controls = new import_obsidian.Setting(itemEl).setName("\u64CD\u4F5C").setDesc("\u6062\u590D\u3001\u6536\u85CF\u6216\u5220\u9664\u8FD9\u4E2A\u5386\u53F2\u7248\u672C\u3002");
      controls.addButton((button) => {
        button.setButtonText("\u6062\u590D");
        button.onClick(() => {
          this.onRestore(entry);
          this.close();
        });
      });
      controls.addButton((button) => {
        button.setButtonText(entry.favorite ? "\u53D6\u6D88\u6536\u85CF" : "\u6536\u85CF");
        button.onClick(() => {
          this.entries = this.entries.map((item) => item.id === entry.id ? { ...item, favorite: !item.favorite } : item);
          this.onUpdateEntries(this.entries);
          this.render();
        });
      });
      controls.addButton((button) => {
        button.setWarning();
        button.setButtonText("\u5220\u9664");
        button.onClick(() => {
          const confirmed = window.confirm("\u786E\u8BA4\u5220\u9664\u8FD9\u4E2A\u5386\u53F2\u7248\u672C\u5417\uFF1F\u5220\u9664\u540E\u65E0\u6CD5\u6062\u590D\u3002");
          if (!confirmed) {
            return;
          }
          this.entries = this.entries.filter((item) => item.id !== entry.id);
          this.onUpdateEntries(this.entries);
          this.render();
        });
      });
    });
  }
  onClose() {
    this.contentEl.empty();
  }
};
