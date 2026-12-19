import { createElement } from "react";
import { PassThrough } from "node:stream";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { renderToPipeableStream } from "react-dom/server";
import { createServer } from "vite";

const projectRoot = fileURLToPath(new URL("../", import.meta.url));
const outputDirectory = path.join(projectRoot, "dist");

function renderMarkup(element) {
  return new Promise((resolve, reject) => {
    let markup = "";
    let renderError = null;
    let settled = false;
    let stream;
    const timeout = setTimeout(() => {
      stream?.abort();
      reject(new Error("Timed out while prerendering a route."));
    }, 45000);

    function fail(error) {
      if (settled) return;
      settled = true;
      clearTimeout(timeout);
      reject(error);
    }

    stream = renderToPipeableStream(element, {
      onAllReady() {
        const output = new PassThrough();
        output.on("data", (chunk) => {
          markup += chunk.toString();
        });
        output.once("error", fail);
        output.once("end", () => {
          if (settled) return;
          settled = true;
          clearTimeout(timeout);
          if (renderError) reject(renderError);
          else resolve(markup);
        });
        stream.pipe(output);
      },
      onShellError: fail,
      onError(error) {
        renderError ||= error;
      },
    });
  });
}

function createDocument(template, markup, helmet, routePath) {
  const cleanTemplate = template
    .replace(/<meta\b[^>]*\bdata-rh=["']true["'][^>]*\/?>/gi, "")
    .replace(/<title\b[^>]*>[\s\S]*?<\/title>/i, "");
  const rootPattern = /<div id=["']root["']><\/div>/;

  if (!rootPattern.test(cleanTemplate)) {
    throw new Error(`Could not find the empty React root while prerendering ${routePath}.`);
  }

  const headMarkup = [
    helmet.title,
    helmet.meta,
    helmet.link,
    helmet.script,
    helmet.style,
    helmet.noscript,
  ]
    .filter(Boolean)
    .map((element) => element.toString())
    .filter(Boolean)
    .join("\n");

  if (!headMarkup) {
    throw new Error(`React Helmet did not produce route metadata for ${routePath}.`);
  }

  const withContent = cleanTemplate.replace(
    rootPattern,
    `<div id="root">${markup}</div>`,
  );
  const scriptPosition = withContent.search(/<script(?:\s[^>]*)?>/i);
  const headEnd = withContent.toLowerCase().indexOf("</head>");
  const insertionPoint = scriptPosition >= 0 ? scriptPosition : headEnd;

  if (insertionPoint < 0) {
    throw new Error(`Could not find a head insertion point while prerendering ${routePath}.`);
  }

  return (
    withContent.slice(0, insertionPoint) +
    `${headMarkup}\n` +
    withContent.slice(insertionPoint)
  );
}

const vite = await createServer({
  root: projectRoot,
  configFile: path.join(projectRoot, "vite.config.js"),
  server: { middlewareMode: true },
  resolve: {
    alias: [{ find: "react-router-dom", replacement: "react-router" }],
  },
  ssr: { noExternal: ["react-helmet-async"] },
  appType: "custom",
  logLevel: "error",
});

try {
  const [
    { AppRoutes },
    { pages },
    { ThemeProvider },
    helmetModule,
    routerModule,
  ] = await Promise.all([
    vite.ssrLoadModule("/src/App.jsx"),
    vite.ssrLoadModule("/src/data/pages.js"),
    vite.ssrLoadModule("/src/components/layout/ThemeProvider.jsx"),
    vite.ssrLoadModule("react-helmet-async"),
    vite.ssrLoadModule("react-router"),
  ]);
  const HelmetProvider = helmetModule.HelmetProvider;
  const StaticRouter = routerModule.StaticRouter;
  const template = await readFile(path.join(outputDirectory, "index.html"), "utf8");

  for (const page of pages) {
    const helmetContext = {};
    const tree = createElement(
      HelmetProvider,
      { context: helmetContext },
      createElement(
        ThemeProvider,
        null,
        createElement(
          StaticRouter,
          { location: page.path },
          createElement(AppRoutes),
        ),
      ),
    );
    const markup = await renderMarkup(tree);
    const helmet = helmetContext.helmet;

    if (!markup.includes("<h1")) {
      throw new Error(`The prerendered route has no visible heading: ${page.path}`);
    }

    const html = createDocument(template, markup, helmet, page.path);
    const routeDirectory = page.path === "/"
      ? outputDirectory
      : path.join(outputDirectory, page.path.slice(1));
    const destination = path.join(routeDirectory, "index.html");

    await mkdir(routeDirectory, { recursive: true });
    await writeFile(destination, html, "utf8");
  }

  // Private pages get a prerendered shell. The content console shell (its loading
  // screen) is served for every /admin/content/* section by a rewrite in vercel.json.
  const privateRoutes = [
    ["/admin/login", "admin/login"],
    ["/admin/dashboard", "admin/dashboard"],
    ["/admin/content/blog", "admin/content"],
  ];
  for (const [routePath, outputPath] of privateRoutes) {
    const helmetContext = {};
    const tree = createElement(
      HelmetProvider,
      { context: helmetContext },
      createElement(
        ThemeProvider,
        null,
        createElement(
          StaticRouter,
          { location: routePath },
          createElement(AppRoutes),
        ),
      ),
    );
    const markup = await renderMarkup(tree);
    if (!markup.includes("<h1")) {
      throw new Error(`The prerendered private route has no visible heading: ${routePath}`);
    }

    const html = createDocument(template, markup, helmetContext.helmet, routePath);
    const destination = path.join(outputDirectory, outputPath, "index.html");
    await mkdir(path.dirname(destination), { recursive: true });
    await writeFile(destination, html, "utf8");
  }

  console.log(`Prerendered ${pages.length + privateRoutes.length} routes with route-specific head and page content.`);
} finally {
  await vite.close();
}
