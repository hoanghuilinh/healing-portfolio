# Healing Portfolio

Portfolio of Hoàng Huy Linh, a UX/UI Designer with 10 years of building digital products, now also learning to ship code with AI.

**Live:** https://healing-portfolio-rho.vercel.app (Vietnamese at `/`, English at `/en`)

![Home page of Healing Portfolio in English: dark sidebar on the left, intro, work history and featured projects](docs/images/readme-home.webp)

## What is inside

- **Projects:** real case studies (FanPlus Live, Healing Icons, Healing UI) with images, videos and captions.
- **Design moments, Interactions, Lab:** small design details, live interaction demos and side projects.
- **Writing:** articles on UX psychology with sources and DOI links.
- **About and CV:** web CV plus PDF in two languages.

## Stack

Next.js 16 (App Router, static pages), React 19, Tailwind CSS 4, shadcn/ui, [Healing Icons](https://github.com/hoanghuilinh/Healing-Icons), Keystatic (content editing), MDX and YAML content, deployed on Vercel.

Quality checks run on every pull request: lint, typecheck, content checks, build, 404 and sitemap checks, layout checks from 320 to 1280px, interaction flows with axe accessibility checks, and Lighthouse.

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000. Content lives in `content/<collection>/<slug>/` (`index.yaml`, `body-vi.mdx`, `body-en.mdx`); edit it in files or at http://localhost:3000/keystatic.

## Tài liệu (tiếng Việt)

Portfolio của Hoàng Huy Linh, UX/UI Designer. Song ngữ VI (`/`) và EN (`/en`).

- Quy tắc làm việc: `CLAUDE.md`
- Trạng thái và việc tiếp theo: `docs/HANDOFF.md`
- Kế hoạch: `docs/plan.md`
- Quy tắc giao diện: `docs/ui-rules.md`
- Nội dung: `content/README.md`
- Chạy trên máy (Mac, Windows), kéo code mới, xem PR: `docs/chay-tren-may.md`

## License

Code is shared for reference. Text, images, videos and case study content are © Hoàng Huy Linh; please ask before reusing them.
