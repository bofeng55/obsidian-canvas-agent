import {
  App,
  Menu,
  Modal,
  Notice,
  Plugin,
  PluginSettingTab,
  requestUrl,
  Setting,
  WorkspaceLeaf,
  TFile,
} from "obsidian";

interface CanvasNodeBase {
  id: string;
  type: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

interface CanvasTextNode extends CanvasNodeBase {
  type: "text";
  text: string;
}

interface CanvasFileNode extends CanvasNodeBase {
  type: "file";
  file: string;
}

interface CanvasGroupNode extends CanvasNodeBase {
  type: "group";
  label?: string;
}

interface CanvasEdge {
  id: string;
  fromNode: string;
  toNode: string;
}

interface CanvasData {
  nodes: Array<CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase>;
  edges?: CanvasEdge[];
}

interface CanvasLikeNode {
  id?: string;
  text?: string;
  file?: string;
}

interface CanvasSelectionLike {
  size?: number;
  values?: () => Iterable<CanvasLikeNode>;
}

interface CanvasViewLike {
  canvas?: {
    selection?: CanvasSelectionLike;
  };
}

interface CanvasRuntimeNode {
  id?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  file?: TFile;
  canvas: CanvasRuntime;
  getData(): CanvasTextNode | CanvasFileNode | CanvasNodeBase;
  setData(data: Record<string, unknown>): void;
}

interface CanvasRuntimeSelectionData {
  nodes: Array<CanvasTextNode | CanvasFileNode | CanvasNodeBase>;
  edges: CanvasEdge[];
}

interface CanvasRuntime {
  readonly?: boolean;
  selection: Set<CanvasRuntimeNode>;
  nodes: Map<string, CanvasRuntimeNode>;
  edges?: Map<string, unknown>;
  createTextNode(options: {
    pos: { x: number; y: number };
    size?: { width: number; height: number };
    text?: string;
    focus?: boolean;
  }): CanvasRuntimeNode;
  addEdge?: (edge: Record<string, unknown>) => unknown;
  setData?: (data: CanvasData) => void;
  getData(): CanvasData;
  getSelectionData(): CanvasRuntimeSelectionData;
  requestSave?: () => void;
  view?: {
    requestSave?: () => void;
  };
}

interface OptimizedImagePayload {
  data: string;
  mimeType: string;
}

interface TextContextParts {
  direction: string;
  dialogue: string;
}

type TextNodeRole = "direction" | "dialogue" | "mixed" | "unknown";

interface FrameContext {
  imageNode: CanvasFileNode | null;
  sourceNode: CanvasNodeBase;
  direction: string;
  dialogue: string;
  order?: number;
}

interface ShotContext {
  imageNodes: CanvasFileNode[];
  imageNode: CanvasFileNode | null;
  textNode: CanvasTextNode | null;
  dialogueText: string;
  groupNotes: string;
  anchorNode: CanvasRuntimeNode | undefined;
  mode: "single" | "group";
  sourceNodeIds: string[];
  sourceGroupId: string | null;
}

interface PromptHistoryEntry {
  id: string;
  createdAt: string;
  label: string;
  prompt: string;
  favorite?: boolean;
}

interface PromptNodeMeta {
  history: PromptHistoryEntry[];
  mode?: "single" | "group";
  sourceNodeIds?: string[];
  sourceGroupId?: string | null;
  parentPromptNodeId?: string | null;
  origin?: "generated" | "revision" | "restored";
}

interface ShotVideoPromptSettings {
  promptTemplate: string;
  suffix: string;
  globalDirection: string;
  geminiApiKey: string;
  geminiModel: string;
  geminiEndpoint: string;
  imageMaxDimension: number;
  imageJpegQuality: number;
}

const DEFAULT_SETTINGS: ShotVideoPromptSettings = {
  promptTemplate: [
    "你是资深分镜导演和视频提示词编剧。",
    "请根据以下输入，为这个镜头生成一条可直接用于 AI 视频模型的中文提示词。",
    "要求：",
    "1. 保留镜头主体、场景、动作和情绪。",
    "2. 把导演讲戏转换成清晰的镜头语言。",
    "3. 明确镜头运动、景别、光线、氛围、节奏。",
    "4. 输出为单段，不要解释，不要分点。",
    "",
    "镜头图：{{image}}",
    "导演讲戏：{{direction}}",
    "",
    "请输出视频提示词：",
  ].join("\n"),
  suffix:
    "电影感，叙事明确，人物动作自然，运镜稳定，细节真实，避免字幕、水印、畸形手部。如果提供了台词，必须完整保留原文，不可改写，不可删减。",
  globalDirection: "",
  geminiApiKey: "",
  geminiModel: "gemini-3-flash-preview",
  geminiEndpoint: "https://generativelanguage.googleapis.com/v1beta/models",
  imageMaxDimension: 1024,
  imageJpegQuality: 0.82,
};

const IMAGE_EXTENSIONS = new Set([
  "png",
  "jpg",
  "jpeg",
  "webp",
  "gif",
  "bmp",
  "svg",
]);

const PROMPT_NODE_HEADER = "[AI Video Prompt]";
const IMAGE_REVERSE_PROMPT_NODE_HEADER = "[AI Image Reverse Prompt]";
const HISTORY_ARCHIVE_DEBOUNCE_MS = 1200;
const IMAGE_REVERSE_SYSTEM_PROMPT = `你是专业的图像反推提示词专家，接下来我会给你上传图片，用英文全方位对图片进行描述。
------
1. **主体与行为 (Subject & Action)**
作用：清晰描述画面**核心焦点（通常位于中景）**的人物、物体及其动态。这是画面的故事核心。
核心要素：人物数量、身份、外貌特征、服装、发型、配饰（如：清代留辫子的少年, 亚洲古代渔村女孩,戴着银饰项链）、姿态、动作、表情（如：痛苦挣扎, 好奇地看着）以及他们之间的互动关系。
常用词：一个亚洲古代渔村女孩在船上, 清代留辫子的少年在看着, 一群人围坐, (对该主体的完整、独立的描述)例如："一个年轻的亚洲女孩身穿古朴长袍，留着长辫子，戴着银质的发簪和项链，侧身坐着，右手轻抚着船上的铜壶，抬头凝视着星空。", 一个白发苍苍的老人盘腿而坐，戴着圆眼镜，手捧着一个木碗，神情专注。"。如果是群众等配角，可以用一个对象概括，例如"背景是模糊的人群，他们..."。
示例：一个古代渔村女孩从背后用双臂穿过一个清代男孩的腋下，向上游去，男孩闭着眼表情痛苦，
2. **环境与背景 (Environment & Background)**
作用：构建画面所处的具体场景，增加真实感和故事性。
核心要素：时间（傍晚, 黎明, 下午，深夜）、地点（宋代卧房, 海水中, 滩涂上，木质渔船上）、天气（晴天，蓝天, 狂风暴雨天）、关键背景元素（燃烧的木船, 高大的芦苇荡, 远处山峦）。
注意：当画面有明确的前景元素以增强层次感时，可以在此部分补充说明，例如：前景有一些虚化的树根作为遮掩。
示例：在夜晚的中国宋代卧房内，背后是圆窗和栅格，窗外的背景火光漫天，有燃烧的战船和士兵。
3. **构图与镜头 (Composition & Lens)**
作用：用摄影和电影的专业语言精确控制画面，包括视角、景别、光线和镜头效果，特别是如何处理景深。
核心要素：
* 景别 (Shot Size)：大特写，特写, 近景, 中景, 全景, 远景
* 视角 (Angle)：平视, 仰视视角, 俯视视角, 低机位, 鸟瞰视角，水上水下交界的水面视角
* 镜头与景深 (Lens & Depth of Field)：长焦镜头, 广角镜头，200mm焦段，35mm焦段，浅景深 (背景虚化), 压缩透视, 前景虚化
* 光线 (Lighting)：黎明霞光, 逆光, 左侧画外光, 黄金时刻右侧光线, 人物头颈肩被阳光照射充足
示例：绝对的俯视视角，近景景别，长焦镜头拍摄，浅景深，焦点在玉石挂坠上，左上侧有黎明的光感。
4. **画面氛围与风格 (Atmosphere & Style)**
作用：为画面注入灵魂，定义整体的艺术风格、情绪基调和细节质感。
核心要素：
* 质感/渲染风格：CG电影风格, 虚幻引擎渲染, 3D 渲染质感
* 艺术氛围：电影氛围, 电影质感
* 色彩基调：黎明色调, 晚霞色调, 暗调
* 细节要求：细节真实细腻, 超清画质, 真实海水质感, 人物身上有水渍和波光
常用词：电影氛围质感, CG 电影质感, 虚幻引擎渲染，超清画质
千万不能出现真人、写实的字眼、
示例：电影氛围，CG 电影质感，黎明色调。
------
最后去掉小标题，把以上提示词合并输出为一整段提示词。`;

export default class AiShotVideoPromptPlugin extends Plugin {
  settings: ShotVideoPromptSettings = DEFAULT_SETTINGS;
  private archiveTimers = new Map<string, number>();

  async onload() {
    await this.loadSettings();

    this.addCommand({
      id: "generate-single-shot-prompt-node-from-selection",
      name: "根据当前选区生成单镜头提示词",
      callback: async () => {
        await this.generatePromptNodeFromActiveSelection("single");
      },
    });

    this.addCommand({
      id: "generate-shot-group-prompt-node-from-selection",
      name: "根据当前选区生成镜头组提示词",
      callback: async () => {
        await this.generatePromptNodeFromActiveSelection("group");
      },
    });

    this.addCommand({
      id: "revise-prompt-node-from-feedback",
      name: "根据反馈修改当前选区提示词",
      callback: async () => {
        await this.revisePromptNodeFromActiveSelection();
      },
    });

    this.addCommand({
      id: "view-prompt-history-from-selection",
      name: "查看当前选中提示词的历史",
      callback: async () => {
        await this.viewPromptHistoryFromActiveSelection();
      },
    });

    this.addCommand({
      id: "reverse-image-prompt-from-selection",
      name: "根据当前选区反推图片提示词",
      callback: async () => {
        await this.generateImageReversePromptFromActiveSelection();
      },
    });

    this.registerEvent(
      this.app.workspace.on("canvas:node-menu", (menu: Menu, node: CanvasRuntimeNode) => {
        this.addNodeMenuItem(menu, node);
      }),
    );

    this.registerEvent(
      this.app.workspace.on("canvas:selection-menu", (menu: Menu, canvas: CanvasRuntime) => {
        this.addSelectionMenuItem(menu, canvas);
      }),
    );

    this.registerEvent(
      this.app.workspace.on("advanced-canvas:node-text-content-changed", (_canvas: CanvasRuntime, node: CanvasRuntimeNode) => {
        this.schedulePromptArchive(node);
      }),
    );

    this.addSettingTab(new AiShotVideoPromptSettingTab(this.app, this));
  }

  async loadSettings() {
    this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
  }

  async saveSettings() {
    await this.saveData(this.settings);
  }

  private addNodeMenuItem(menu: Menu, node: CanvasRuntimeNode) {
    const nodeData = node.getData();
    if (this.isGeneratedPromptNode(nodeData)) {
      menu.addItem((item) => {
        item.setTitle("查看提示词历史");
        item.setIcon("history");
        item.onClick(() => {
          this.openPromptHistoryModal(node.canvas, node);
        });
      });

      const revisionContext = this.resolvePromptRevisionContext(node.canvas);
      if (revisionContext) {
        menu.addItem((item) => {
          item.setTitle("根据反馈修改提示词");
          item.setIcon("pencil");
          item.onClick(async () => {
            await this.revisePromptNodeFromFeedback(node.canvas);
          });
        });
      }
      return;
    }

    if (!this.settings.geminiApiKey.trim()) {
      return;
    }

    if (this.isSupportedAnchorNode(nodeData)) {
      menu.addItem((item) => {
        item.setTitle("生成单镜头提示词");
        item.setIcon("sparkles");
        item.onClick(async () => {
          await this.generatePromptNodeForContext(node.canvas, "single", node);
        });
      });
      menu.addItem((item) => {
        item.setTitle("生成镜头组提示词");
        item.setIcon("gallery-horizontal");
        item.onClick(async () => {
          await this.generatePromptNodeForContext(node.canvas, "group", node);
        });
      });
      if (nodeData.type === "file" && this.isImagePath((nodeData as CanvasFileNode).file)) {
        menu.addItem((item) => {
          item.setTitle("反推图片提示词");
          item.setIcon("image");
          item.onClick(async () => {
            await this.generateImageReversePromptNode(node.canvas, node);
          });
        });
      }
    }
  }

  private addSelectionMenuItem(menu: Menu, canvas: CanvasRuntime) {
    if (!this.settings.geminiApiKey.trim() || canvas.readonly) {
      return;
    }

    const selection = canvas.getSelectionData().nodes;
    if (selection.length === 0) {
      return;
    }

    menu.addItem((item) => {
      item.setTitle("生成单镜头提示词");
      item.setIcon("sparkles");
      item.onClick(async () => {
        await this.generatePromptNodeForContext(canvas, "single");
      });
    });

    menu.addItem((item) => {
      item.setTitle("生成镜头组提示词");
      item.setIcon("gallery-horizontal");
      item.onClick(async () => {
        await this.generatePromptNodeForContext(canvas, "group");
      });
    });

    if (selection.some((node) => node.type === "file" && typeof (node as CanvasFileNode).file === "string" && this.isImagePath((node as CanvasFileNode).file))) {
      menu.addItem((item) => {
        item.setTitle("反推图片提示词");
        item.setIcon("image");
        item.onClick(async () => {
          await this.generateImageReversePromptNode(canvas);
        });
      });
    }

    if (this.resolvePromptRevisionContext(canvas)) {
      menu.addItem((item) => {
        item.setTitle("根据反馈修改提示词");
        item.setIcon("pencil");
        item.onClick(async () => {
          await this.revisePromptNodeFromFeedback(canvas);
        });
      });
    }
  }

  private async generatePromptNodeFromActiveSelection(mode: "single" | "group") {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new Notice("请先聚焦一个 Canvas 视图。");
      return;
    }

    await this.generatePromptNodeForContext(canvas, mode);
  }

  private async revisePromptNodeFromActiveSelection() {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new Notice("请先聚焦一个 Canvas 视图。");
      return;
    }

    await this.revisePromptNodeFromFeedback(canvas);
  }

  private async viewPromptHistoryFromActiveSelection() {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new Notice("请先聚焦一个 Canvas 视图。");
      return;
    }

    const promptNode = Array.from(canvas.selection.values()).find((node) => this.isGeneratedPromptNode(node.getData()));
    if (!promptNode) {
      new Notice("请先选中一个已生成的 prompt 节点。");
      return;
    }

    this.openPromptHistoryModal(canvas, promptNode);
  }

  private async generateImageReversePromptFromActiveSelection() {
    const activeLeaf = this.app.workspace.activeLeaf;
    const canvas = this.getActiveCanvas(activeLeaf);
    if (!canvas) {
      new Notice("请先聚焦一个 Canvas 视图。");
      return;
    }

    await this.generateImageReversePromptNode(canvas);
  }

  private getActiveCanvas(activeLeaf: WorkspaceLeaf | null): CanvasRuntime | null {
    if (!activeLeaf) {
      return null;
    }

    const view = activeLeaf.view as CanvasViewLike & { canvas?: CanvasRuntime };
    return view.canvas ?? null;
  }

  private isSupportedAnchorNode(node: CanvasTextNode | CanvasFileNode | CanvasNodeBase): boolean {
    if (node.type === "file" && typeof (node as CanvasFileNode).file === "string") {
      return this.isImagePath((node as CanvasFileNode).file);
    }

    return node.type === "text" && !this.isGeneratedPromptNode(node);
  }

  private isGeneratedPromptNode(node: CanvasTextNode | CanvasFileNode | CanvasNodeBase): boolean {
    return node.type === "text" && typeof (node as CanvasTextNode).text === "string"
      ? (node as CanvasTextNode).text.trim().startsWith(PROMPT_NODE_HEADER)
      : false;
  }

  private async generatePromptNodeForContext(
    canvas: CanvasRuntime,
    mode: "single" | "group",
    anchorNode?: CanvasRuntimeNode,
  ): Promise<void> {
    if (canvas.readonly) {
      new Notice("当前 Canvas 处于只读状态。");
      return;
    }

    if (!this.settings.geminiApiKey.trim()) {
      new Notice("请先在插件设置里填写 Gemini API Key。");
      return;
    }

    const activeFile = this.app.workspace.getActiveFile();
    if (!activeFile || activeFile.extension !== "canvas") {
      new Notice("请先打开一个 Canvas 文件。");
      return;
    }

    const canvasData = this.getCanvasData(canvas, activeFile);
    const context = mode === "group"
      ? this.resolveGroupShotContext(canvasData, activeFile, canvas, anchorNode)
      : this.resolveSingleShotContext(canvasData, activeFile, canvas, anchorNode);
    if (!context) {
      new Notice("没有解析出可用的镜头内容。");
      return;
    }

    new Notice(mode === "group" ? "正在生成镜头组提示词..." : "正在生成单镜头提示词...");
    try {
      const prompt = await this.generateVideoPromptWithGemini(
        context.imageNodes,
        context.textNode,
        activeFile,
        context.dialogueText,
        context.groupNotes,
      );
      const promptNode = this.createPromptTextNode(
        canvas,
        context.anchorNode ?? anchorNode,
        this.formatPromptNodeText(prompt),
        "generated",
        this.buildPromptHistoryEntries(prompt, "AI 生成"),
        {
          mode: context.mode,
          sourceNodeIds: context.sourceNodeIds,
          sourceGroupId: context.sourceGroupId,
          parentPromptNodeId: context.anchorNode && this.isGeneratedPromptNode(context.anchorNode.getData())
            ? context.anchorNode.id ?? null
            : null,
          origin: "generated",
        },
      );
      if (context.anchorNode && this.isGeneratedPromptNode(context.anchorNode.getData())) {
        this.linkPromptNodes(canvas, context.anchorNode, promptNode, "generated");
      }
      this.requestCanvasSave(canvas);
      new Notice("已在 Canvas 中插入视频提示词节点。");
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Gemini 请求失败。";
      new Notice(message);
    }
  }

  private async generateImageReversePromptNode(canvas: CanvasRuntime, anchorNode?: CanvasRuntimeNode): Promise<void> {
    if (canvas.readonly) {
      new Notice("当前 Canvas 处于只读状态。");
      return;
    }

    if (!this.settings.geminiApiKey.trim()) {
      new Notice("请先在插件设置里填写 Gemini API Key。");
      return;
    }

    const activeFile = this.app.workspace.getActiveFile();
    if (!activeFile || activeFile.extension !== "canvas") {
      new Notice("请先打开一个 Canvas 文件。");
      return;
    }

    const imageNode = this.resolveImageReverseTarget(canvas, anchorNode);
    if (!imageNode) {
      new Notice("请先选中一个图片节点。");
      return;
    }

    const runtimeAnchor = anchorNode ?? canvas.nodes.get(imageNode.id);
    new Notice("正在反推图片提示词...");
    try {
      const prompt = await this.generateImageReversePromptWithGemini(imageNode, activeFile);
      this.createPromptTextNode(
        canvas,
        runtimeAnchor,
        this.formatImageReversePromptNodeText(prompt),
        "generated",
      );
      this.requestCanvasSave(canvas);
      new Notice("已在 Canvas 中插入图片反推提示词节点。");
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Gemini 请求失败。";
      new Notice(message);
    }
  }

  private async revisePromptNodeFromFeedback(canvas: CanvasRuntime): Promise<void> {
    if (canvas.readonly) {
      new Notice("当前 Canvas 处于只读状态。");
      return;
    }

    if (!this.settings.geminiApiKey.trim()) {
      new Notice("请先在插件设置里填写 Gemini API Key。");
      return;
    }

    const activeFile = this.app.workspace.getActiveFile();
    if (!activeFile || activeFile.extension !== "canvas") {
      new Notice("请先打开一个 Canvas 文件。");
      return;
    }

    const revisionContext = this.resolvePromptRevisionContext(canvas);
    if (!revisionContext) {
      new Notice("请同时选中一个已生成的 prompt 节点和至少一个反馈文本节点。");
      return;
    }

    const canvasData = this.getCanvasData(canvas, activeFile);
    const shotContext = this.resolveShotContext(canvasData, activeFile, canvas, revisionContext.promptNode);

    new Notice("正在根据反馈修改提示词...");
    try {
      const revisedPrompt = await this.reviseVideoPromptWithGemini({
        canvasFile: activeFile,
        promptNode: revisionContext.promptNode,
        feedbackText: revisionContext.feedbackText,
        imageNodes: shotContext?.imageNodes ?? [],
        textNode: shotContext?.textNode ?? null,
        dialogueText: shotContext?.dialogueText ?? "",
        groupNotes: shotContext?.groupNotes ?? "",
      });

      const promptNode = this.createPromptTextNode(
        canvas,
        revisionContext.promptNode,
        this.formatPromptNodeText(revisedPrompt),
        "revision",
        this.buildPromptHistoryEntries(
          revisedPrompt,
          "AI 修改",
          this.getPromptNodeHistoryEntries(revisionContext.promptNode),
        ),
        {
          ...(this.getPromptNodeMeta(revisionContext.promptNode) ?? {}),
          parentPromptNodeId: revisionContext.promptNode.id ?? null,
          origin: "revision",
        },
      );
      this.linkPromptNodes(canvas, revisionContext.promptNode, promptNode, "revision");
      this.requestCanvasSave(canvas);
      new Notice("已根据反馈新增修订版 prompt 节点。");
    } catch (error) {
      console.error(error);
      const message = error instanceof Error ? error.message : "Gemini 请求失败。";
      new Notice(message);
    }
  }

  private getCanvasData(canvas: CanvasRuntime, canvasFile: TFile): CanvasData {
    void canvasFile;
    return canvas.getData();
  }

  private resolveShotContext(
    canvasData: CanvasData,
    canvasFile: TFile,
    canvas: CanvasRuntime,
    anchorNode?: CanvasRuntimeNode,
  ): ShotContext | null {
    const meta = anchorNode ? this.getPromptNodeMeta(anchorNode) : null;
    return meta?.mode === "single"
      ? this.resolveSingleShotContext(canvasData, canvasFile, canvas, anchorNode)
      : this.resolveGroupShotContext(canvasData, canvasFile, canvas, anchorNode);
  }

  private resolveSingleShotContext(
    canvasData: CanvasData,
    canvasFile: TFile,
    canvas: CanvasRuntime,
    anchorNode?: CanvasRuntimeNode,
  ): ShotContext | null {
    const anchorData = anchorNode?.getData();
    const selectedNodes = canvas.getSelectionData().nodes;
    const selectedIds = new Set(selectedNodes.map((node) => node.id));
    const neighborMap = this.buildNeighborMap(canvasData.edges ?? []);
    const targetGroup = this.findTargetGroupNode(canvasData.nodes, selectedIds, anchorData);
    const scopedNodes = this.resolveScopedNodes(canvasData.nodes, selectedIds, anchorData, neighborMap);
    const textNodes = scopedNodes.filter(
      (node): node is CanvasTextNode =>
        node.type === "text" &&
        typeof (node as CanvasTextNode).text === "string" &&
        (node as CanvasTextNode).text.trim().length > 0 &&
        !this.isGeneratedPromptNode(node as CanvasTextNode),
    );
    const imageNodes = scopedNodes.filter(
      (node): node is CanvasFileNode =>
        node.type === "file" &&
        typeof (node as CanvasFileNode).file === "string" &&
        this.isImagePath((node as CanvasFileNode).file),
    );
    const sortedImageNodes = this.sortImageNodes(imageNodes);
    const imageNode = this.resolveBestImageNode(anchorData, sortedImageNodes, textNodes);
    const singleTextNodes = textNodes.filter((node) => {
      const order = this.getShotOrder(node);
      return order === undefined || order === 1;
    });
    const candidateTextNodes = singleTextNodes.length > 0 ? singleTextNodes : textNodes;
    const textContext = this.extractTextContext(candidateTextNodes);
    const matchedTextNode = imageNode
      ? (
        this.resolveBestTextNode(anchorData, imageNode, candidateTextNodes, neighborMap) ??
        this.findNearestTextNode(imageNode, candidateTextNodes)
      )
      : this.resolveAnchorTextNode(anchorData, candidateTextNodes) ?? candidateTextNodes[0] ?? null;

    const textNode = matchedTextNode
      ? {
          ...matchedTextNode,
          text: textContext.direction || matchedTextNode.text,
        }
      : textContext.direction
        ? {
            id: anchorData?.id ?? this.createId(),
            type: "text",
            x: anchorData?.x ?? 0,
            y: anchorData?.y ?? 0,
            width: anchorData?.width ?? 320,
            height: anchorData?.height ?? 180,
            text: textContext.direction,
          }
        : null;

    if (!imageNode && !textNode && !textContext.dialogue.trim()) {
      return null;
    }

    return {
      imageNodes: imageNode ? [imageNode] : [],
      imageNode,
      textNode,
      dialogueText: textContext.dialogue,
      groupNotes: "",
      anchorNode: anchorNode ?? (imageNode ? canvas.nodes.get(imageNode.id) : matchedTextNode?.id ? canvas.nodes.get(matchedTextNode.id) : undefined),
      mode: "single",
      sourceNodeIds: scopedNodes.map((node) => node.id).filter((id): id is string => typeof id === "string" && id.length > 0),
      sourceGroupId: targetGroup?.id ?? null,
    };
  }

  private resolveGroupShotContext(
    canvasData: CanvasData,
    canvasFile: TFile,
    canvas: CanvasRuntime,
    anchorNode?: CanvasRuntimeNode,
  ): ShotContext | null {
    const anchorData = anchorNode?.getData();
    const selectedNodes = canvas.getSelectionData().nodes;
    const selectedIds = new Set(selectedNodes.map((node) => node.id));
    const neighborMap = this.buildNeighborMap(canvasData.edges ?? []);
    const targetGroup = this.findTargetGroupNode(canvasData.nodes, selectedIds, anchorData);
    const scopedNodes = this.resolveScopedNodes(canvasData.nodes, selectedIds, anchorData, neighborMap);
    const textNodes = scopedNodes.filter(
      (node): node is CanvasTextNode =>
        node.type === "text" &&
        typeof (node as CanvasTextNode).text === "string" &&
        (node as CanvasTextNode).text.trim().length > 0 &&
        !this.isGeneratedPromptNode(node as CanvasTextNode),
    );
    const textContext = this.extractTextContext(textNodes);
    const imageNodes = scopedNodes.filter(
      (node): node is CanvasFileNode =>
        node.type === "file" &&
        typeof (node as CanvasFileNode).file === "string" &&
        this.isImagePath((node as CanvasFileNode).file),
    );
    const sortedImageNodes = this.sortImageNodes(imageNodes);
    const imageNode = this.resolveBestImageNode(anchorData, sortedImageNodes, textNodes);

    const frameContexts = textNodes
      .map((node) => {
        const text = node.text.trim();
        const frameContext = this.extractTextContext([{ ...node, text }]);
        return {
          imageNode: null,
          sourceNode: node,
          direction: frameContext.direction || text,
          dialogue: frameContext.dialogue,
          order: this.getShotOrder(node),
        };
      });
    const orderedFrameContexts = this.sortFrameContexts(frameContexts);

    const matchedTextNode =
      textNodes.find((node) => this.getTextNodeRole(node) !== "dialogue") ?? null;
    const textNode = matchedTextNode
      ? {
          ...matchedTextNode,
          text: textContext.direction || matchedTextNode.text,
        }
      : textContext.direction
        ? {
            id: anchorData?.id ?? this.createId(),
            type: "text",
            x: anchorData?.x ?? 0,
            y: anchorData?.y ?? 0,
            width: anchorData?.width ?? 320,
            height: anchorData?.height ?? 180,
            text: textContext.direction,
          }
        : null;

    if (sortedImageNodes.length === 0 && !textNode && !textContext.dialogue.trim()) {
      return null;
    }

    const runtimeAnchor =
      anchorNode ??
      (anchorData?.id ? canvas.nodes.get(anchorData.id) : undefined) ??
      (matchedTextNode?.id ? canvas.nodes.get(matchedTextNode.id) : undefined) ??
      (imageNode ? canvas.nodes.get(imageNode.id) : undefined);

    return {
      imageNodes: sortedImageNodes,
      imageNode,
      textNode,
      dialogueText: textContext.dialogue,
      groupNotes: this.buildReferenceFrameInstruction(orderedFrameContexts),
      anchorNode: runtimeAnchor,
      mode: "group",
      sourceNodeIds: scopedNodes.map((node) => node.id).filter((id): id is string => typeof id === "string" && id.length > 0),
      sourceGroupId: targetGroup?.id ?? null,
    };
  }

  private resolveBestImageNode(
    anchorData: CanvasTextNode | CanvasFileNode | CanvasNodeBase | undefined,
    imageNodes: CanvasFileNode[],
    textNodes: CanvasTextNode[],
  ): CanvasFileNode | null {
    if (anchorData?.type === "file" && this.isImagePath((anchorData as CanvasFileNode).file)) {
      return anchorData as CanvasFileNode;
    }

    if (imageNodes.length === 1) {
      return imageNodes[0];
    }

    if (anchorData?.type === "text" && typeof (anchorData as CanvasTextNode).text === "string") {
      return this.findNearestImageNode(anchorData, imageNodes);
    }

    if (textNodes.length === 1) {
      return this.findNearestImageNode(textNodes[0], imageNodes);
    }

    return imageNodes[0];
  }

  private resolveBestTextNode(
    anchorData: CanvasTextNode | CanvasFileNode | CanvasNodeBase | undefined,
    imageNode: CanvasFileNode,
    textNodes: CanvasTextNode[],
    neighborMap: Map<string, Set<string>>,
  ): CanvasTextNode | null {
    if (anchorData?.type === "text" && typeof (anchorData as CanvasTextNode).text === "string") {
      const text = (anchorData as CanvasTextNode).text.trim();
      if (text.length > 0) {
        return anchorData as CanvasTextNode;
      }
    }

    return this.findConnectedTextNodeInComponent(imageNode, textNodes, neighborMap);
  }

  private resolveAnchorTextNode(
    anchorData: CanvasTextNode | CanvasFileNode | CanvasNodeBase | undefined,
    textNodes: CanvasTextNode[],
  ): CanvasTextNode | null {
    if (anchorData?.type === "text" && typeof (anchorData as CanvasTextNode).text === "string") {
      const text = (anchorData as CanvasTextNode).text.trim();
      if (text.length > 0) {
        return anchorData as CanvasTextNode;
      }
    }

    return textNodes[0] ?? null;
  }

  private findNearestImageNode(
    anchorNode: CanvasTextNode | CanvasFileNode | CanvasNodeBase,
    imageNodes: CanvasFileNode[],
  ): CanvasFileNode | null {
    if (imageNodes.length === 0) {
      return null;
    }

    let bestNode: CanvasFileNode | null = null;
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

  private sortImageNodes(imageNodes: CanvasFileNode[]): CanvasFileNode[] {
    return [...imageNodes].sort((left, right) => {
      const yDiff = left.y - right.y;
      if (Math.abs(yDiff) > 80) {
        return yDiff;
      }

      return left.x - right.x;
    });
  }

  private sortFrameContexts(frameContexts: FrameContext[]): FrameContext[] {
    return [...frameContexts].sort((left, right) => {
      const leftOrder = left.order ?? Number.POSITIVE_INFINITY;
      const rightOrder = right.order ?? Number.POSITIVE_INFINITY;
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

  private getShotOrder(node: CanvasTextNode | null | undefined): number | undefined {
    if (!node) {
      return undefined;
    }

    const raw = node.text.trim();
    const match = raw.match(/^(?:镜头|shot)\s*([0-9]{1,3})\s*[:：]/i);
    if (!match) {
      return undefined;
    }

    const value = Number.parseInt(match[1], 10);
    return Number.isFinite(value) ? value : undefined;
  }

  private buildReferenceFrameInstruction(frameContexts: FrameContext[]): string {
    if (frameContexts.length <= 1) {
      return "";
    }

    const frameLines = frameContexts.map((frame, index) => {
      const parts = [`镜头 ${index + 1}`];
      parts.push(frame.imageNode ? "有参考图" : "无参考图，仅有文字脚本");
      if (frame.direction.trim()) {
        parts.push(`要点：${frame.direction.trim()}`);
      }
      if (frame.dialogue.trim()) {
        parts.push(`台词：${frame.dialogue.trim()}`);
      }
      return parts.join("，");
    });

    const hasDialogue = frameContexts.some((frame) => frame.dialogue.trim().length > 0);
    return [
      "这是一个镜头组任务。",
      `镜头顺序：\n${frameLines.join("\n")}`,
      hasDialogue ? "如果某个镜头提供了台词，最终 Prompt 中必须保留对应镜头的台词，不要改写台词内容。" : "",
      frameContexts.some((frame) => !frame.imageNode) ? "对于没有参考图的镜头，需要严格根据文字脚本补全画面、人物、动作和镜头设计。" : "",
      "请根据镜头顺序自行补全自然、清晰的切换节奏。",
    ]
      .filter((line) => line.length > 0)
      .join("\n");
  }

  private resolveImageReverseTarget(canvas: CanvasRuntime, anchorNode?: CanvasRuntimeNode): CanvasFileNode | null {
    const anchorData = anchorNode?.getData();
    if (anchorData?.type === "file" && typeof (anchorData as CanvasFileNode).file === "string" && this.isImagePath((anchorData as CanvasFileNode).file)) {
      return anchorData as CanvasFileNode;
    }

    const selectedNodes = canvas.getSelectionData().nodes;
    return selectedNodes.find(
      (node): node is CanvasFileNode =>
        node.type === "file" &&
        typeof (node as CanvasFileNode).file === "string" &&
        this.isImagePath((node as CanvasFileNode).file),
    ) ?? null;
  }

  private async generateVideoPromptWithGemini(
    imageNodes: CanvasFileNode[],
    textNode: CanvasTextNode | null,
    canvasFile: TFile,
    dialogueText: string,
    groupNotes: string,
  ): Promise<string> {
    const imagePayloads = await this.prepareGeminiImagePayloads(imageNodes, canvasFile);
    const imageLabel = imagePayloads.length > 0 ? imagePayloads.map((item) => item.path).join("、") : "未提供镜头图";
    const directionText = textNode?.text?.trim() || "未提供导演讲戏文本";
    const promptText = this.replaceTemplateValue(
      this.replaceTemplateValue(this.settings.promptTemplate, "{{image}}", imageLabel),
      "{{direction}}",
      directionText,
    );
    const dialogueBlock = dialogueText.trim().length > 0 ? `\n台词（必须完整保留原文）:\n${dialogueText}` : "";
    const globalDirectionBlock = this.settings.globalDirection.trim()
      ? `\n全局风格备注：\n${this.settings.globalDirection.trim()}`
      : "";
    const groupBlock = groupNotes.trim().length > 0 ? `\n${groupNotes.trim()}` : "";

    const parts = imagePayloads.map((item) => ({
      inline_data: {
        mime_type: item.mimeType,
        data: item.data,
      },
    }));
    parts.push({
      text: `${promptText}${dialogueBlock}${globalDirectionBlock}${groupBlock}\n${this.settings.suffix}`.trim(),
    });

    const endpoint = `${this.settings.geminiEndpoint.replace(/\/$/, "")}/${this.settings.geminiModel}:generateContent`;
    const response = await requestUrl({
      url: endpoint,
      method: "POST",
      contentType: "application/json",
      headers: {
        "x-goog-api-key": this.settings.geminiApiKey.trim(),
      },
      body: JSON.stringify({
        contents: [
          {
            parts,
          },
        ],
        system_instruction: {
          parts: [
            {
              text: "你是专业的视频生成提示词导演，只输出最终可直接使用的中文视频生成 Prompt，不要解释。",
            },
          ],
        },
        generationConfig: {
          temperature: 0.4,
        },
      }),
    });

    const text = this.extractGeminiText(response.json);
    if (!text) {
      throw new Error("Gemini 没有返回可用的文本内容。");
    }

    return text.trim();
  }

  private async generateImageReversePromptWithGemini(imageNode: CanvasFileNode, canvasFile: TFile): Promise<string> {
    const imagePayloads = await this.prepareGeminiImagePayloads([imageNode], canvasFile);
    const firstImage = imagePayloads[0];
    if (!firstImage) {
      throw new Error("找不到可用的图片文件。");
    }

    const endpoint = `${this.settings.geminiEndpoint.replace(/\/$/, "")}/${this.settings.geminiModel}:generateContent`;
    const response = await requestUrl({
      url: endpoint,
      method: "POST",
      contentType: "application/json",
      headers: {
        "x-goog-api-key": this.settings.geminiApiKey.trim(),
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                inline_data: {
                  mime_type: firstImage.mimeType,
                  data: firstImage.data,
                },
              },
              {
                text: "请先输出英文完整提示词一整段，再空一行输出中文完整提示词一整段。不要小标题，不要编号，不要解释，不要补充任何额外说明。英文和中文都必须覆盖主体与行为、环境与背景、构图与镜头、画面氛围与风格。千万不要出现真人、写实这类字眼。",
              },
            ],
          },
        ],
        system_instruction: {
          parts: [
            {
              text: IMAGE_REVERSE_SYSTEM_PROMPT,
            },
          ],
        },
        generationConfig: {
          temperature: 0.3,
        },
      }),
    });

    const text = this.extractGeminiText(response.json);
    if (!text) {
      throw new Error("Gemini 没有返回可用的反推提示词。");
    }

    return text.trim();
  }

  private async reviseVideoPromptWithGemini(input: {
    canvasFile: TFile;
    promptNode: CanvasRuntimeNode;
    feedbackText: string;
    imageNodes: CanvasFileNode[];
    textNode: CanvasTextNode | null;
    dialogueText: string;
    groupNotes: string;
  }): Promise<string> {
    const originalPrompt = this.stripPromptNodeHeader((input.promptNode.getData() as CanvasTextNode).text ?? "");
    const directionText = input.textNode?.text?.trim() || "未提供导演讲戏文本";
    const dialogueBlock =
      input.dialogueText.trim().length > 0 ? `\n台词（必须完整保留原文）:\n${input.dialogueText}` : "";
    const globalDirectionBlock = this.settings.globalDirection.trim()
      ? `\n全局风格备注：\n${this.settings.globalDirection.trim()}`
      : "";

    const parts: Array<Record<string, unknown>> = [];
    const imagePayloads = await this.prepareGeminiImagePayloads(input.imageNodes, input.canvasFile);
    for (const imagePayload of imagePayloads) {
      parts.push({
        inline_data: {
          mime_type: imagePayload.mimeType,
          data: imagePayload.data,
        },
      });
    }

    parts.push({
      text: [
        "你是资深分镜导演和视频提示词编剧。",
        "请根据原始提示词和反馈意见，输出修订后的单段视频提示词。",
        "要求：",
        "1. 必须吸收反馈意见。",
        "2. 保留镜头核心叙事和画面逻辑。",
        "3. 如果提供了台词，必须完整保留原文，不可删减，不可改写。",
        "4. 只输出修订后的最终提示词，不要解释。",
        "",
        `原始提示词：${originalPrompt}`,
        `导演讲戏：${directionText}`,
        `${dialogueBlock}`.trim(),
        `${globalDirectionBlock}`.trim(),
        input.groupNotes.trim(),
        `反馈意见：${input.feedbackText.trim()}`,
        this.settings.suffix,
      ]
        .filter((line) => line.length > 0)
        .join("\n"),
    });

    const endpoint = `${this.settings.geminiEndpoint.replace(/\/$/, "")}/${this.settings.geminiModel}:generateContent`;
    const response = await requestUrl({
      url: endpoint,
      method: "POST",
      contentType: "application/json",
      headers: {
        "x-goog-api-key": this.settings.geminiApiKey.trim(),
      },
      body: JSON.stringify({
        contents: [
          {
            parts,
          },
        ],
        system_instruction: {
          parts: [
            {
              text: "你是专业的视频生成提示词导演，只输出最终可直接使用的中文视频生成 Prompt，不要解释。",
            },
          ],
        },
        generationConfig: {
          temperature: 0.4,
        },
      }),
    });

    const text = this.extractGeminiText(response.json);
    if (!text) {
      throw new Error("Gemini 没有返回可用的修订提示词。");
    }

    return text.trim();
  }

  private extractGeminiText(responseJson: unknown): string {
    const candidates = (responseJson as { candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }> })
      ?.candidates;
    if (!candidates) {
      return "";
    }

    const parts = candidates.flatMap((candidate) => candidate.content?.parts ?? []);
    return parts
      .map((part) => part.text ?? "")
      .filter((text) => text.trim().length > 0)
      .join("\n")
      .trim();
  }

  private createPromptTextNode(
    canvas: CanvasRuntime,
    anchorNode: CanvasRuntimeNode | undefined,
    prompt: string,
    variant: "generated" | "revision" = "generated",
    historyEntries?: PromptHistoryEntry[],
    meta?: Partial<PromptNodeMeta>,
  ): CanvasRuntimeNode {
    const width = 420;
    const height = Math.max(180, Math.min(520, Math.ceil(prompt.length / 24) * 24));
    const pos = anchorNode
      ? {
          x: variant === "revision" ? anchorNode.x : anchorNode.x + anchorNode.width + 80,
          y: variant === "revision" ? anchorNode.y + anchorNode.height + 80 : anchorNode.y,
        }
      : {
          x: 0,
          y: 0,
        };

    const textNode = canvas.createTextNode({
      pos,
      size: { width, height },
      text: prompt,
      focus: false,
    });

    textNode.setData({
      ...textNode.getData(),
      text: prompt,
      color: "4",
      aiShotVideoPromptMeta: {
        history: historyEntries ?? [],
        mode: meta?.mode,
        sourceNodeIds: meta?.sourceNodeIds ?? [],
        sourceGroupId: meta?.sourceGroupId ?? null,
        parentPromptNodeId: meta?.parentPromptNodeId ?? null,
        origin: meta?.origin,
      },
    });
    return textNode;
  }

  private requestCanvasSave(canvas: CanvasRuntime) {
    canvas.requestSave?.();
    canvas.view?.requestSave?.();
  }

  private filterNodesBySelection(
    nodes: Array<CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase>,
    selectedNodeIds?: Set<string>,
  ): Array<CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase> {
    if (!selectedNodeIds || selectedNodeIds.size === 0) {
      return nodes;
    }

    return nodes.filter((node) => selectedNodeIds.has(node.id));
  }

  private resolveScopedNodes(
    nodes: Array<CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase>,
    selectedNodeIds: Set<string>,
    anchorData: CanvasTextNode | CanvasFileNode | CanvasNodeBase | undefined,
    neighborMap: Map<string, Set<string>>,
  ): Array<CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase> {
    const targetGroup = this.findTargetGroupNode(nodes, selectedNodeIds, anchorData);
    if (targetGroup) {
      return nodes.filter((node) => this.isNodeInsideGroup(node, targetGroup) && node.id !== targetGroup.id);
    }

    let scopeIds: Set<string> | undefined;
    if (anchorData?.id) {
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

  private findTargetGroupNode(
    nodes: Array<CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase>,
    selectedNodeIds: Set<string>,
    anchorData: CanvasTextNode | CanvasFileNode | CanvasNodeBase | undefined,
  ): CanvasGroupNode | null {
    const groupNodes = nodes.filter((node): node is CanvasGroupNode => node.type === "group");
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

  private findSmallestContainingGroup(
    candidateNodes: Array<CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase>,
    groupNodes: CanvasGroupNode[],
  ): CanvasGroupNode | null {
    const matchingGroups = groupNodes.filter((group) => candidateNodes.every((node) => this.isNodeInsideGroup(node, group)));
    if (matchingGroups.length === 0) {
      return null;
    }

    return matchingGroups.sort((left, right) => left.width * left.height - right.width * right.height)[0];
  }

  private isNodeInsideGroup(
    node: CanvasTextNode | CanvasFileNode | CanvasGroupNode | CanvasNodeBase,
    group: CanvasGroupNode,
  ): boolean {
    if (node.id === group.id) {
      return true;
    }

    const nodeCenterX = node.x + node.width / 2;
    const nodeCenterY = node.y + node.height / 2;
    return (
      nodeCenterX >= group.x &&
      nodeCenterX <= group.x + group.width &&
      nodeCenterY >= group.y &&
      nodeCenterY <= group.y + group.height
    );
  }

  private buildNeighborMap(edges: CanvasEdge[]): Map<string, Set<string>> {
    const map = new Map<string, Set<string>>();

    for (const edge of edges) {
      if (!map.has(edge.fromNode)) {
        map.set(edge.fromNode, new Set());
      }
      if (!map.has(edge.toNode)) {
        map.set(edge.toNode, new Set());
      }
      map.get(edge.fromNode)?.add(edge.toNode);
      map.get(edge.toNode)?.add(edge.fromNode);
    }

    return map;
  }

  private getSelectedCanvasNodeIds(activeLeaf: WorkspaceLeaf | null): Set<string> | undefined {
    const selection = this.getCanvasSelection(activeLeaf);
    if (!selection?.values) {
      return undefined;
    }

    const ids = new Set<string>();
    for (const item of selection.values()) {
      if (typeof item?.id === "string" && item.id.length > 0) {
        ids.add(item.id);
      }
    }

    return ids.size > 0 ? ids : undefined;
  }

  private getCanvasSelection(activeLeaf: WorkspaceLeaf | null): CanvasSelectionLike | undefined {
    if (!activeLeaf) {
      return undefined;
    }

    const view = activeLeaf.view as CanvasViewLike | undefined;
    return view?.canvas?.selection;
  }

  private findConnectedTextNodeInComponent(
    imageNode: CanvasFileNode,
    textNodes: CanvasTextNode[],
    neighborMap: Map<string, Set<string>>,
  ): CanvasTextNode | null {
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

  private collectConnectedNodeIds(
    startNodeId: string,
    neighborMap: Map<string, Set<string>>,
  ): Set<string> {
    const visited = new Set<string>();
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

  private findNearestTextNode(imageNode: CanvasFileNode, textNodes: CanvasTextNode[]): CanvasTextNode | null {
    if (textNodes.length === 0) {
      return null;
    }

    let bestNode: CanvasTextNode | null = null;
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

  private distanceBetween(a: CanvasNodeBase, b: CanvasNodeBase): number {
    const ax = a.x + a.width / 2;
    const ay = a.y + a.height / 2;
    const bx = b.x + b.width / 2;
    const by = b.y + b.height / 2;

    return Math.hypot(ax - bx, ay - by);
  }

  private resolveImageDisplayPath(canvasFile: TFile, imagePath: string): string {
    const normalized = imagePath.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
    const directMatch = this.app.vault.getAbstractFileByPath(normalized);
    if (directMatch instanceof TFile) {
      return directMatch.path;
    }

    const baseDir = canvasFile.parent?.path ?? "";
    const combined = `${baseDir ? `${baseDir}/` : ""}${imagePath}`.replace(/\\/g, "/").replace(/\/{2,}/g, "/");
    const relativeMatch = this.app.vault.getAbstractFileByPath(combined);
    if (relativeMatch instanceof TFile) {
      return relativeMatch.path;
    }

    return imagePath;
  }

  private isImagePath(path: string): boolean {
    const extension = path.split(".").pop()?.toLowerCase();
    return extension ? IMAGE_EXTENSIONS.has(extension) : false;
  }

  private replaceTemplateValue(template: string, token: string, value: string): string {
    return template.split(token).join(value);
  }

  private resolvePromptRevisionContext(
    canvas: CanvasRuntime,
  ): { promptNode: CanvasRuntimeNode; feedbackText: string } | null {
    const selectedNodes = Array.from(canvas.selection.values());
    const textNodes = selectedNodes.filter((node) => node.getData().type === "text");
    const promptNode = textNodes.find((node) => this.isGeneratedPromptNode(node.getData()));
    if (!promptNode) {
      return null;
    }

    const feedbackTexts = textNodes
      .filter((node) => node !== promptNode)
      .map((node) => ((node.getData() as CanvasTextNode).text ?? "").trim())
      .filter((text) => text.length > 0);

    if (feedbackTexts.length === 0) {
      return null;
    }

    return {
      promptNode,
      feedbackText: feedbackTexts.join("\n\n"),
    };
  }

  private schedulePromptArchive(node: CanvasRuntimeNode) {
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

  private archivePromptNodeIfNeeded(node: CanvasRuntimeNode) {
    const data = node.getData() as CanvasTextNode & { aiShotVideoPromptMeta?: PromptNodeMeta };
    if (data.type !== "text") {
      return;
    }

    const currentPrompt = this.stripPromptNodeHeader(data.text);
    if (!currentPrompt) {
      return;
    }

    const nextHistory = this.buildPromptHistoryEntries(
      currentPrompt,
      "手动修改",
      this.getPromptNodeHistoryEntries(node),
    );
    if (nextHistory.length === this.getPromptNodeHistoryEntries(node).length) {
      return;
    }

    node.setData({
      ...data,
      aiShotVideoPromptMeta: {
        ...(this.getPromptNodeMeta(node) ?? {}),
        history: nextHistory,
      },
    });
  }

  private linkPromptNodes(
    canvas: CanvasRuntime,
    fromNode: CanvasRuntimeNode,
    toNode: CanvasRuntimeNode,
    variant: "generated" | "revision",
  ) {
    if (!fromNode.id || !toNode.id) {
      return;
    }

    const edgeId = `ai-shot-prompt-edge-${fromNode.id}-${toNode.id}`;
    if (canvas.edges?.has(edgeId)) {
      return;
    }

    const edge = variant === "revision"
      ? {
          id: edgeId,
          fromNode: fromNode.id,
          fromSide: "bottom",
          fromFloating: true,
          toNode: toNode.id,
          toSide: "top",
          toFloating: true,
        }
      : {
          id: edgeId,
          fromNode: fromNode.id,
          fromSide: "right",
          fromFloating: true,
          toNode: toNode.id,
          toSide: "left",
          toFloating: true,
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
      const nextEdges = [...(data.edges ?? [])];
      if (!nextEdges.some((item) => item.id === edgeId)) {
        nextEdges.push(edge as CanvasEdge);
      }
      if (canvas.setData) {
        canvas.setData({
          ...data,
          edges: nextEdges,
        });
      }
    } catch (error) {
      console.warn("Failed to link prompt nodes.", error);
    }
  }

  private getPromptNodeHistoryEntries(promptNode: CanvasRuntimeNode): PromptHistoryEntry[] {
    const data = promptNode.getData() as CanvasTextNode & { aiShotVideoPromptMeta?: PromptNodeMeta };
    return Array.isArray(data.aiShotVideoPromptMeta?.history) ? data.aiShotVideoPromptMeta.history : [];
  }

  private getPromptNodeMeta(promptNode: CanvasRuntimeNode): PromptNodeMeta | null {
    const data = promptNode.getData() as CanvasTextNode & { aiShotVideoPromptMeta?: PromptNodeMeta };
    return data.aiShotVideoPromptMeta ?? null;
  }

  private buildPromptHistoryEntries(
    prompt: string,
    label: string,
    existingEntries: PromptHistoryEntry[] = [],
    favorite = false,
  ): PromptHistoryEntry[] {
    const trimmedPrompt = prompt.trim();
    const nextEntries = existingEntries.slice();
    const lastEntry = nextEntries[nextEntries.length - 1];
    if (lastEntry?.prompt === trimmedPrompt) {
      return nextEntries;
    }

    nextEntries.push({
      id: this.createId(),
      createdAt: new Date().toISOString(),
      label,
      prompt: trimmedPrompt,
      favorite,
    });
    return nextEntries;
  }

  private createId(): string {
    return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  }

  private openPromptHistoryModal(canvas: CanvasRuntime, promptNode: CanvasRuntimeNode) {
    new PromptHistoryModal(this.app, {
      canvas,
      promptNode,
      entries: this.getPromptNodeHistoryEntries(promptNode),
      onRestore: (entry) => {
        const restoredNode = this.createPromptTextNode(
          canvas,
          promptNode,
          this.formatPromptNodeText(entry.prompt),
          "revision",
          this.buildPromptHistoryEntries(
            entry.prompt,
            `从历史恢复：${entry.label}`,
            this.getPromptNodeHistoryEntries(promptNode),
            entry.favorite ?? false,
          ),
          {
            ...(this.getPromptNodeMeta(promptNode) ?? {}),
            parentPromptNodeId: promptNode.id ?? null,
            origin: "restored",
          },
        );
        this.linkPromptNodes(canvas, promptNode, restoredNode, "revision");
        this.requestCanvasSave(canvas);
        new Notice("已从历史恢复为新 prompt 节点。");
      },
      onUpdateEntries: (entries) => {
        const data = promptNode.getData() as CanvasTextNode & { aiShotVideoPromptMeta?: PromptNodeMeta };
        promptNode.setData({
          ...data,
          aiShotVideoPromptMeta: {
            ...(this.getPromptNodeMeta(promptNode) ?? {}),
            history: entries,
          },
        });
        this.requestCanvasSave(canvas);
      },
    }).open();
  }

  private formatPromptNodeText(prompt: string): string {
    return `${PROMPT_NODE_HEADER}\n${prompt.trim()}`;
  }

  private formatImageReversePromptNodeText(prompt: string): string {
    return `${IMAGE_REVERSE_PROMPT_NODE_HEADER}\n${prompt.trim()}`;
  }

  private stripPromptNodeHeader(text: string): string {
    return text.replace(new RegExp(`^${this.escapeRegExp(PROMPT_NODE_HEADER)}\\s*`), "").trim();
  }

  private getTextNodeRole(node: CanvasTextNode): TextNodeRole {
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

  private extractTextContext(textNodes: CanvasTextNode[]): TextContextParts {
    const dialogueBlocks: string[] = [];
    const directionBlocks: string[] = [];

    for (const node of textNodes) {
      const raw = node.text.trim();
      if (!raw) {
        continue;
      }

      const role = this.getTextNodeRole(node);
      const normalized = raw
        .replace(/^(?:(?:镜头|shot)\s*\d*|讲戏|导演讲戏|脚本|分镜|动作|note|script)\s*[:：]\s*/i, "")
        .replace(/^(?:台词|对白|dialogue)\s*[:：]\s*/i, "");

      const dialogueMatches = raw.match(/(?:台词|对白)[:：]\s*([\s\S]+)/g) ?? [];
      const quotedLines = raw.match(/[“"「『][^”"」』]+[”"」』]/g) ?? [];
      const dialogueParts = [
        ...dialogueMatches.map((item) => item.replace(/^(?:台词|对白)\s*[:：]\s*/i, "").trim()),
        ...quotedLines.map((item) => item.trim()),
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
      dialogue: dialogueBlocks.unique().join("\n").trim(),
    };
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  private arrayBufferToBase64(buffer: ArrayBuffer): string {
    let binary = "";
    const bytes = new Uint8Array(buffer);
    const chunkSize = 32768;

    for (let index = 0; index < bytes.length; index += chunkSize) {
      const chunk = bytes.subarray(index, index + chunkSize);
      binary += String.fromCharCode(...chunk);
    }

    return btoa(binary);
  }

  private getMimeType(path: string): string {
    const extension = path.split(".").pop()?.toLowerCase();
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

  private async prepareGeminiImagePayload(imageFile: TFile): Promise<OptimizedImagePayload> {
    const originalBuffer = await this.app.vault.readBinary(imageFile);
    const optimized = await this.optimizeImageForUpload(originalBuffer, imageFile.path);
    if (optimized) {
      return optimized;
    }

    return {
      data: this.arrayBufferToBase64(originalBuffer),
      mimeType: this.getMimeType(imageFile.path),
    };
  }

  private async prepareGeminiImagePayloads(
    imageNodes: CanvasFileNode[],
    canvasFile: TFile,
  ): Promise<Array<OptimizedImagePayload & { path: string }>> {
    const payloads: Array<OptimizedImagePayload & { path: string }> = [];

    for (const imageNode of imageNodes) {
      const imagePath = this.resolveImageDisplayPath(canvasFile, imageNode.file);
      const imageFile = this.app.vault.getFileByPath(imagePath);
      if (!imageFile) {
        continue;
      }

      const payload = await this.prepareGeminiImagePayload(imageFile);
      payloads.push({
        ...payload,
        path: imageFile.path,
      });
    }

    return payloads;
  }

  private async optimizeImageForUpload(
    buffer: ArrayBuffer,
    path: string,
  ): Promise<OptimizedImagePayload | null> {
    const mimeType = this.getMimeType(path);
    if (!mimeType.startsWith("image/") || mimeType === "image/svg+xml") {
      return null;
    }

    const image = await this.loadImageElement(buffer, mimeType);
    const maxDimension = Math.max(256, this.settings.imageMaxDimension);
    const largestSide = Math.max(image.naturalWidth, image.naturalHeight);
    const scale = largestSide > maxDimension ? maxDimension / largestSide : 1;
    const targetWidth = Math.max(1, Math.round(image.naturalWidth * scale));
    const targetHeight = Math.max(1, Math.round(image.naturalHeight * scale));

    if (scale >= 1 && buffer.byteLength <= 1_500_000) {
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
    const blob = await new Promise<Blob | null>((resolve) => {
      canvas.toBlob(resolve, "image/jpeg", this.settings.imageJpegQuality);
    });
    if (!blob) {
      return null;
    }

    const optimizedBuffer = await blob.arrayBuffer();
    return {
      data: this.arrayBufferToBase64(optimizedBuffer),
      mimeType: "image/jpeg",
    };
  }

  private async loadImageElement(buffer: ArrayBuffer, mimeType: string): Promise<HTMLImageElement> {
    const blob = new Blob([buffer], { type: mimeType });
    const url = URL.createObjectURL(blob);

    try {
      const image = new Image();
      image.decoding = "async";
      await new Promise<void>((resolve, reject) => {
        image.onload = () => resolve();
        image.onerror = () => reject(new Error("图片解码失败。"));
        image.src = url;
      });
      return image;
    } finally {
      URL.revokeObjectURL(url);
    }
  }

}

class AiShotVideoPromptSettingTab extends PluginSettingTab {
  plugin: AiShotVideoPromptPlugin;

  constructor(app: App, plugin: AiShotVideoPromptPlugin) {
    super(app, plugin);
    this.plugin = plugin;
  }

  display(): void {
    const { containerEl } = this;
    containerEl.empty();

    containerEl.createEl("h2", { text: "AI Shot Video Prompt" });

    new Setting(containerEl)
      .setName("Gemini API key")
      .setDesc("用于调用 Google Gemini 的 API Key。输入后会以隐藏形式显示。")
      .addText((text) => {
        text
          .setPlaceholder("AIza...")
          .setValue(this.plugin.settings.geminiApiKey)
          .onChange(async (value) => {
            this.plugin.settings.geminiApiKey = value.trim();
            await this.plugin.saveSettings();
          });
        text.inputEl.type = "password";
      });

    new Setting(containerEl)
      .setName("Gemini model")
      .setDesc("默认使用 gemini-3-flash-preview。")
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_SETTINGS.geminiModel)
          .setValue(this.plugin.settings.geminiModel)
          .onChange(async (value) => {
            this.plugin.settings.geminiModel = value.trim() || DEFAULT_SETTINGS.geminiModel;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Gemini endpoint")
      .setDesc("一般不需要修改。")
      .addText((text) =>
        text
          .setPlaceholder(DEFAULT_SETTINGS.geminiEndpoint)
          .setValue(this.plugin.settings.geminiEndpoint)
          .onChange(async (value) => {
            this.plugin.settings.geminiEndpoint = value.trim() || DEFAULT_SETTINGS.geminiEndpoint;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Global style direction")
      .setDesc("类似网页版里的全局风格备注，会参与生成和修订。")
      .addTextArea((text) => {
        text
          .setPlaceholder("例如：偏写实史诗感，冷色调，克制运镜，避免夸张表演。")
          .setValue(this.plugin.settings.globalDirection)
          .onChange(async (value) => {
            this.plugin.settings.globalDirection = value.trim();
            await this.plugin.saveSettings();
          });
        text.inputEl.rows = 4;
      });

    new Setting(containerEl)
      .setName("Upload max dimension")
      .setDesc("上传到 Gemini 前，图片最长边会缩到这个尺寸以内。")
      .addText((text) =>
        text
          .setPlaceholder(String(DEFAULT_SETTINGS.imageMaxDimension))
          .setValue(String(this.plugin.settings.imageMaxDimension))
          .onChange(async (value) => {
            const parsed = Number.parseInt(value, 10);
            this.plugin.settings.imageMaxDimension = Number.isFinite(parsed)
              ? Math.max(256, parsed)
              : DEFAULT_SETTINGS.imageMaxDimension;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("JPEG quality")
      .setDesc("图片压缩质量，范围 0.1 到 1。")
      .addText((text) =>
        text
          .setPlaceholder(String(DEFAULT_SETTINGS.imageJpegQuality))
          .setValue(String(this.plugin.settings.imageJpegQuality))
          .onChange(async (value) => {
            const parsed = Number.parseFloat(value);
            this.plugin.settings.imageJpegQuality = Number.isFinite(parsed)
              ? Math.min(1, Math.max(0.1, parsed))
              : DEFAULT_SETTINGS.imageJpegQuality;
            await this.plugin.saveSettings();
          }),
      );

    new Setting(containerEl)
      .setName("Prompt template")
      .setDesc("可用变量: {{image}} 和 {{direction}}。")
      .addTextArea((text) => {
        text
          .setPlaceholder(DEFAULT_SETTINGS.promptTemplate)
          .setValue(this.plugin.settings.promptTemplate)
          .onChange(async (value) => {
            this.plugin.settings.promptTemplate = value.trim() || DEFAULT_SETTINGS.promptTemplate;
            await this.plugin.saveSettings();
          });
        text.inputEl.rows = 14;
        text.inputEl.addClass("ai-shot-video-prompt__template");
      });

    new Setting(containerEl)
      .setName("Prompt suffix")
      .setDesc("统一追加在每条提示词末尾的风格约束。")
      .addTextArea((text) => {
        text
          .setPlaceholder(DEFAULT_SETTINGS.suffix)
          .setValue(this.plugin.settings.suffix)
          .onChange(async (value) => {
            this.plugin.settings.suffix = value.trim() || DEFAULT_SETTINGS.suffix;
            await this.plugin.saveSettings();
          });
        text.inputEl.rows = 4;
      });

    containerEl.createEl("p", {
      cls: "ai-shot-video-prompt__hint",
      text: "当前版本默认优先按连线匹配图片和文本；没有连线时，退回到按空间距离最近的文本节点配对。",
    });
  }
}

class PromptHistoryModal extends Modal {
  private canvas: CanvasRuntime;
  private promptNode: CanvasRuntimeNode;
  private entries: PromptHistoryEntry[];
  private onRestore: (entry: PromptHistoryEntry) => void;
  private onUpdateEntries: (entries: PromptHistoryEntry[]) => void;

  constructor(
    app: App,
    input: {
      canvas: CanvasRuntime;
      promptNode: CanvasRuntimeNode;
      entries: PromptHistoryEntry[];
      onRestore: (entry: PromptHistoryEntry) => void;
      onUpdateEntries: (entries: PromptHistoryEntry[]) => void;
    },
  ) {
    super(app);
    this.canvas = input.canvas;
    this.promptNode = input.promptNode;
    this.entries = input.entries;
    this.onRestore = input.onRestore;
    this.onUpdateEntries = input.onUpdateEntries;
  }

  onOpen(): void {
    void this.canvas;
    void this.promptNode;
    this.setTitle("提示词历史");
    this.render();
  }

  private render(): void {
    this.contentEl.empty();

    if (this.entries.length === 0) {
      this.contentEl.createEl("p", { text: "这个 prompt 节点还没有历史记录。" });
      return;
    }

    const listEl = this.contentEl.createDiv({ cls: "ai-shot-video-prompt__history-list" });
    [...this.entries].reverse().forEach((entry) => {
      const itemEl = listEl.createDiv({ cls: "ai-shot-video-prompt__history-item" });
      itemEl.createEl("h4", {
        text: `${entry.favorite ? "★ " : ""}${entry.label} · ${new Date(entry.createdAt).toLocaleString()}`,
      });
      itemEl.createEl("pre", {
        text: entry.prompt,
      });

      const controls = new Setting(itemEl).setName("操作").setDesc("恢复、收藏或删除这个历史版本。");
      controls.addButton((button) => {
        button.setButtonText("恢复");
        button.onClick(() => {
          this.onRestore(entry);
          this.close();
        });
      });
      controls.addButton((button) => {
        button.setButtonText(entry.favorite ? "取消收藏" : "收藏");
        button.onClick(() => {
          this.entries = this.entries.map((item) => item.id === entry.id ? { ...item, favorite: !item.favorite } : item);
          this.onUpdateEntries(this.entries);
          this.render();
        });
      });
      controls.addButton((button) => {
        button.setWarning();
        button.setButtonText("删除");
        button.onClick(() => {
          const confirmed = window.confirm("确认删除这个历史版本吗？删除后无法恢复。");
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

  onClose(): void {
    this.contentEl.empty();
  }
}
