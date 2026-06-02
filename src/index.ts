import "@logseq/libs";

const IMAGE_REGEX = /!\[.*?\]\(.*?\)(\{[^}]*\})?/;

const WIDTHS: Array<{
  settingKey: "width1" | "width2" | "width3";
  fallback: number;
}> = [
  { settingKey: "width1", fallback: 400 },
  { settingKey: "width2", fallback: 600 },
  { settingKey: "width3", fallback: 800 },
];

function setWidth(content: string, width: number): string {
  return content.replace(
    /(!\[.*?\]\(.*?\))[ \t]*(\{:[^}]*\})?/,
    `$1{:width ${width}}`
  );
}

function decorateImage(img: HTMLImageElement): void {
  if (img.closest(".iqw-wrap")) return;

  const wrap = parent.document.createElement("div");
  wrap.className = "iqw-wrap";
  img.parentNode!.insertBefore(wrap, img);
  wrap.appendChild(img);

  const overlay = parent.document.createElement("div");
  overlay.className = "iqw-overlay";
  wrap.appendChild(overlay);

  for (const { settingKey, fallback } of WIDTHS) {
    const btn = parent.document.createElement("button");
    btn.className = "iqw-btn";
    const w = (logseq.settings?.[settingKey] as number) ?? fallback;
    btn.textContent = `${w}px`;
    btn.addEventListener("click", async (e) => {
      e.stopPropagation();
      e.preventDefault();
      const blockEl = img.closest("[blockid]") as HTMLElement | null;
      const uuid = blockEl?.getAttribute("blockid");
      if (!uuid) return;
      const block = await logseq.Editor.getBlock(uuid);
      if (!block || !IMAGE_REGEX.test(block.content)) return;
      const width = (logseq.settings?.[settingKey] as number) ?? fallback;
      await logseq.Editor.updateBlock(uuid, setWidth(block.content, width));
      logseq.App.showMsg(`Width set to ${width}px`, "success");
    });
    overlay.appendChild(btn);
  }
}

function scanAndDecorate(): void {
  parent.document
    .querySelectorAll<HTMLImageElement>(".asset-container img")
    .forEach((img) => decorateImage(img));
}

function setupObserver(): void {
  scanAndDecorate();
  const observer = new MutationObserver(() => scanAndDecorate());
  observer.observe(parent.document.body, { childList: true, subtree: true });
}

async function processBlocks(
  blocks: any[],
  counter: { value: number }
): Promise<void> {
  for (const block of blocks) {
    if (block.content && IMAGE_REGEX.test(block.content)) {
      const cleaned = block.content.replace(
        /(\!\[.*?\]\(.*?\))\{([^}]*)\}/g,
        (_, img, attrs) => {
          if (!/:height/.test(attrs)) return `${img}{${attrs}}`;
          const w = attrs.match(/:width (\d+)/);
          return w ? `${img}{:width ${w[1]}}` : img;
        }
      );
      if (cleaned !== block.content) {
        await logseq.Editor.updateBlock(block.uuid, cleaned);
        counter.value++;
      }
    }
    if (block.children) await processBlocks(block.children, counter);
  }
}

async function cleanupCurrentPage(): Promise<void> {
  const page = await logseq.Editor.getCurrentPage();
  if (!page) {
    logseq.App.showMsg("Image Quick Width: no page open", "warning");
    return;
  }

  const counter = { value: 0 };
  const blocks = await logseq.Editor.getPageBlocksTree(page.name);
  if (blocks) await processBlocks(blocks, counter);
  logseq.App.showMsg(
    `Image Quick Width: cleaned ${counter.value} block(s)`,
    "success"
  );
}

async function main() {
  logseq.useSettingsSchema([
    {
      key: "restart-note",
      type: "heading",
      title: "Reload the plugin after changing settings",
      description: "Context menu labels update only on plugin reload.",
      default: null,
    },
    {
      key: "width1",
      type: "number",
      default: 400,
      title: "Button 1 width (px)",
      description: "Width in pixels for the first resize option",
    },
    {
      key: "width2",
      type: "number",
      default: 600,
      title: "Button 2 width (px)",
      description: "Width in pixels for the second resize option",
    },
    {
      key: "width3",
      type: "number",
      default: 800,
      title: "Button 3 width (px)",
      description: "Width in pixels for the third resize option",
    },
  ]);

  logseq.provideStyle(`
    .iqw-wrap {
      position: relative;
      display: inline-block;
      line-height: 0;
    }
    .iqw-overlay {
      position: absolute;
      bottom: 6px;
      left: 6px;
      display: none;
      flex-direction: row;
      gap: 4px;
      z-index: 9999;
      pointer-events: none;
    }
    .iqw-wrap:hover .iqw-overlay {
      display: flex;
    }
    .iqw-btn {
      background: rgba(0, 0, 0, 0.55);
      color: #fff;
      border: 1px solid rgba(255, 255, 255, 0.3);
      border-radius: 3px;
      cursor: pointer;
      font-size: 13px;
      padding: 8px 12px;
      pointer-events: auto;
      white-space: nowrap;
    }
    .iqw-btn:hover {
      background: rgba(0, 0, 0, 0.82);
    }
  `);

  const widthConfigs: Array<{
    key: string;
    settingKey: "width1" | "width2" | "width3";
    fallback: number;
  }> = [
    { key: "set-width-1", settingKey: "width1", fallback: 400 },
    { key: "set-width-2", settingKey: "width2", fallback: 600 },
    { key: "set-width-3", settingKey: "width3", fallback: 800 },
  ];

  for (const { key, settingKey, fallback } of widthConfigs) {
    const labelWidth = (logseq.settings?.[settingKey] as number) ?? fallback;
    logseq.Editor.registerBlockContextMenuItem(
      `Image: Set width ${labelWidth}px`,
      async ({ uuid }) => {
        const block = await logseq.Editor.getBlock(uuid);
        if (!block || !IMAGE_REGEX.test(block.content)) return;
        const width = (logseq.settings?.[settingKey] as number) ?? fallback;
        await logseq.Editor.updateBlock(uuid, setWidth(block.content, width));
        logseq.App.showMsg(`Width set to ${width}px`, "success");
      }
    );
  }

  logseq.App.registerCommandPalette(
    {
      key: "cleanup-image-heights",
      label: "Image Quick Width: Remove height attributes on current page",
    },
    async () => {
      await cleanupCurrentPage();
    }
  );

  setupObserver();
}

logseq.ready(main).catch(console.error);
