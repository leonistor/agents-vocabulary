// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";

const base = "/agents-vocabulary/";

export default defineConfig({
  site: "https://leonistor.github.io",
  base,
  integrations: [
    starlight({
      title: "agents-vocabulary",
      description:
        "Deterministic vocabulary linter for AI coding agents: keep one word per concept, fail on retired words, generate the AGENTS.md table and map the spread.",
      logo: {
        src: "./src/assets/mark.svg",
        alt: "agents-vocabulary treemap mark",
      },
      favicon: "/favicon.svg",
      customCss: ["./src/styles/theme.css"],
      social: [
        {
          label: "GitHub",
          href: "https://github.com/leonistor/agents-vocabulary",
          icon: "github",
        },
        {
          label: "npm",
          href: "https://www.npmjs.com/package/agents-vocabulary",
          icon: "npm",
        },
      ],
      head: [
        {
          tag: "link",
          attrs: {
            rel: "icon",
            type: "image/png",
            sizes: "32x32",
            href: `${base}favicon-32.png`,
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "icon",
            type: "image/png",
            sizes: "16x16",
            href: `${base}favicon-16.png`,
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "icon",
            type: "image/png",
            sizes: "48x48",
            href: `${base}favicon-48.png`,
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "apple-touch-icon",
            sizes: "180x180",
            href: `${base}apple-touch-icon.png`,
          },
        },
        { tag: "meta", attrs: { name: "theme-color", content: "#0f172a" } },
      ],
      components: {
        Hero: "./src/components/LandingHero.astro",
        SocialIcons: "./src/components/SiteNav.astro",
      },
      sidebar: [
        {
          label: "Start here",
          items: [
            { label: "Documentation", slug: "docs" },
            { label: "Getting started", slug: "docs/getting-started" },
            { label: "Config", slug: "docs/config" },
            { label: "Commands", slug: "docs/commands" },
            { label: "Viewing the vocabulary", slug: "docs/view" },
          ],
        },
        { label: "The method", slug: "docs/method" },
        { label: "Using vocab with agents", slug: "docs/agents" },
        {
          label: "Examples",
          items: [
            { label: "Real glossaries", slug: "docs/examples" },
            { label: "Twenty CRM", slug: "docs/examples/twenty" },
            { label: "Yazi", slug: "docs/examples/yazi" },
            { label: "FastAPI", slug: "docs/examples/fastapi" },
            { label: "Traefik", slug: "docs/examples/traefik" },
            { label: "servers fleet", slug: "docs/examples/servers" },
            { label: "demo fixture", slug: "docs/examples/demo" },
          ],
        },
        { label: "Nine-repository demo", slug: "docs/demo" },
        { label: "Changelog", slug: "docs/changelog" },
      ],
    }),
  ],
});
