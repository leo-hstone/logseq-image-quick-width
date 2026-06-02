import "@logseq/libs";

const IMAGE_REGEX = /!\[.*?\]\(.*?\)(\{[^}]*\})?/;

function setWidth(content: string, width: number): string {
  return content.replace(
    /(!\[.*?\]\(.*?\))[ \t]*(\{:[^}]*\})?/,
    `$1{:width ${width}}`
  );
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

async function cleanupAllImages(): Promise<void> {
  const pages = await logseq.Editor.getAllPages();
  if (!pages) return;

  const counter = { value: 0 };
  for (const page of pages) {
    const blocks = await logseq.Editor.getPageBlocksTree(page.name);
    if (!blocks) continue;
    await processBlocks(blocks, counter);
  }
  logseq.App.showMsg(
    `Image Quick Width: cleaned ${counter.value} block(s)`,
    "success"
  );
}

async function main() {
  logseq.useSettingsSchema([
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

  const widthConfigs: Array<{ key: string; settingKey: "width1" | "width2" | "width3"; fallback: number }> = [
    { key: "set-width-1", settingKey: "width1", fallback: 400 },
    { key: "set-width-2", settingKey: "width2", fallback: 600 },
    { key: "set-width-3", settingKey: "width3", fallback: 800 },
  ];

  for (const { key, settingKey, fallback } of widthConfigs) {
    logseq.Editor.registerBlockContextMenuItem(
      `Image: Set width ${fallback}px`,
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
      label: "Image Quick Width: Remove all height attributes",
    },
    async () => {
      await cleanupAllImages();
    }
  );
}

logseq.ready(main).catch(console.error);
