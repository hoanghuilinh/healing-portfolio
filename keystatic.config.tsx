/**
 * Keystatic: trang quản trị nội dung ở /keystatic.
 * Lưu đúng định dạng sẵn có: content/<collection>/<slug>/index.yaml + body-vi.mdx, body-en.mdx;
 * ảnh ở public/images/<collection>/<slug>/. Site vẫn đọc và kiểm bằng zod (src/lib/schema.ts),
 * nên đổi field ở đây thì đổi cả schema.
 * Chạy dev: lưu thẳng vào ổ đĩa (local). Chạy thật: GitHub mode, mỗi lần lưu là một commit.
 */
import { collection, config, fields, singleton } from "@keystatic/core"
import { block, wrapper } from "@keystatic/core/content-components"

const REPO = "hoanghuilinh/healing-portfolio" as const

/** Chữ song ngữ. `en: false` thì EN không bắt buộc (trống thì nội dung không hiện ở EN). */
/** Ghi chú cho đoạn dẫn: dùng lại làm mô tả trên Google (meta description). */
const LEAD_NOTE = "Câu đầu nên dưới 160 ký tự: Google hiện trọn các câu đầu tới 160 ký tự, phần sau chỉ hiện trên trang."
const bi = (label: string, opts: { multiline?: boolean; en?: boolean; description?: string } = {}) =>
  fields.object(
    {
      vi: fields.text({ label: `${label} (VI)`, multiline: opts.multiline, validation: { length: { min: 1 } } }),
      en: fields.text({ label: `${label} (EN)`, multiline: opts.multiline, validation: opts.en === false ? undefined : { length: { min: 1 } } }),
    },
    { label, description: opts.description },
  )
const biOptional = (label: string, multiline = false, description = "Để trống cả hai nếu không dùng") =>
  fields.object(
    { vi: fields.text({ label: `${label} (VI)`, multiline }), en: fields.text({ label: `${label} (EN)`, multiline }) },
    { label, description },
  )
const month = (label: string, required = true) =>
  fields.text({
    label,
    description: "YYYY-MM",
    validation: { isRequired: required, pattern: { regex: /^(\d{4}-\d{2})?$/, message: "Định dạng YYYY-MM" } },
  })
/** Ghi chú chung cho field ảnh: Keystatic đặt lại tên file khi lưu. */
const IMG_NOTE = "Khi lưu, Keystatic đặt tên file theo tên field (ví dụ cover.webp, ogImage.webp) trong thư mục của mục này. Nên dùng .webp dưới 350 KB."
const image = (collectionName: string, label: string) =>
  fields.image({ label, description: IMG_NOTE, directory: `public/images/${collectionName}`, publicPath: `/images/${collectionName}/`, validation: { isRequired: true } })
const status = fields.select({
  label: "Trạng thái",
  options: [
    { label: "Đã xuất bản", value: "published" },
    { label: "Nháp (không hiện trên web)", value: "draft" },
  ],
  defaultValue: "published",
})
const sample = fields.checkbox({ label: "Nội dung mẫu", description: "Bỏ tick khi đã thay bằng nội dung thật", defaultValue: false })
const featured = fields.checkbox({ label: "Nổi bật (hiện ở trang chủ)", defaultValue: false })
const order = fields.integer({ label: "Thứ tự", defaultValue: 100 })
const handle = fields.slug({
  name: { label: "Tên trong trang quản trị", description: "Không hiện trên web, chỉ để tìm mục trong danh sách. Tên hiện trên web là field Tên (hoặc Tên dự án, Tiêu đề) bên dưới." },
  slug: { label: "Slug (đường dẫn)", description: "ASCII không dấu, không đổi sau khi xuất bản" },
})
const tags = fields.array(fields.text({ label: "Tag" }), { label: "Tag", itemLabel: (p) => p.value })

/** Block dùng trong thân bài MDX (src/components/mdx/blocks.tsx). */
const components = {
  Callout: wrapper({
    label: "Callout",
    schema: {
      tone: fields.select({
        label: "Loại",
        options: [
          { label: "Ghi chú", value: "note" },
          { label: "Phát hiện", value: "insight" },
        ],
        defaultValue: "note",
      }),
    },
  }),
  Figure: block({
    label: "Ảnh",
    schema: {
      src: fields.text({ label: "Đường dẫn ảnh", description: "/images/projects/<slug>/ten-anh.webp" }),
      alt: fields.text({ label: "Mô tả ảnh (alt)" }),
      caption: fields.text({ label: "Chú thích" }),
      size: fields.select({ label: "Cỡ", options: [{ label: "Thường", value: "normal" }, { label: "Rộng", value: "wide" }], defaultValue: "normal" }),
      frame: fields.select({ label: "Khung", options: [{ label: "Nền mềm", value: "soft" }, { label: "Không khung", value: "none" }], defaultValue: "soft" }),
    },
  }),
  Video: block({
    label: "Video",
    schema: {
      src: fields.text({ label: "Đường dẫn video mp4", description: "/videos/projects/<slug>/ten-video.mp4 (dưới 1 MB; quay lại bằng npm run video:record)" }),
      poster: fields.text({ label: "Ảnh poster", description: "/images/projects/<slug>/ten-video-poster.webp; kích thước video lấy theo ảnh này" }),
      label: fields.text({ label: "Mô tả video cho trình đọc màn hình", multiline: true }),
      caption: fields.text({ label: "Chú thích dưới video" }),
      cues: fields.array(
        fields.object({
          start: fields.number({ label: "Bắt đầu (giây)", step: 0.1, validation: { isRequired: true, min: 0 } }),
          end: fields.number({ label: "Kết thúc (giây)", step: 0.1, validation: { isRequired: true, min: 0 } }),
          text: fields.text({ label: "Câu phụ đề" }),
        }),
        { label: "Phụ đề", itemLabel: (p) => `${p.fields.start.value ?? 0}s: ${p.fields.text.value}` },
      ),
    },
  }),
  Compare: block({
    label: "So sánh trước / sau",
    schema: {
      before: fields.text({ label: "Ảnh trước" }),
      after: fields.text({ label: "Ảnh sau" }),
      alt: fields.text({ label: "Mô tả (alt)" }),
      beforeLabel: fields.text({ label: "Nhãn trước" }),
      afterLabel: fields.text({ label: "Nhãn sau" }),
    },
  }),
  Quote: wrapper({
    label: "Trích dẫn",
    schema: {
      who: fields.text({ label: "Người nói" }),
      role: fields.text({ label: "Vai trò" }),
    },
  }),
  Steps: block({
    label: "Các bước",
    schema: {
      items: fields.array(fields.object({ title: fields.text({ label: "Tiêu đề" }), text: fields.text({ label: "Mô tả", multiline: true }) }), {
        label: "Bước",
        itemLabel: (p) => p.fields.title.value,
      }),
    },
  }),
  Metrics: block({
    label: "Số liệu",
    schema: {
      items: fields.array(fields.object({ value: fields.text({ label: "Số" }), label: fields.text({ label: "Nhãn" }) }), {
        label: "Số liệu",
        itemLabel: (p) => p.fields.value.value,
      }),
    },
  }),
  Gallery: block({
    label: "Bộ ảnh",
    schema: {
      columns: fields.select({ label: "Số cột", options: [{ label: "2", value: "2" }, { label: "3", value: "3" }], defaultValue: "2" }),
      caption: fields.text({ label: "Chú thích" }),
      items: fields.array(fields.object({ src: fields.text({ label: "Ảnh" }), alt: fields.text({ label: "Alt" }) }), {
        label: "Ảnh",
        itemLabel: (p) => p.fields.src.value,
      }),
    },
  }),
}
const body = (lang: string) => fields.mdx({ label: `Thân bài (${lang})`, components })

export default config({
  storage: process.env.NODE_ENV === "development" ? { kind: "local" } : { kind: "github", repo: REPO },
  ui: {
    brand: {
      name: "Healing",
      // Logo của web ở góc trang quản trị, để nhận ra đúng tab khi mở nhiều tab.
      // eslint-disable-next-line @next/next/no-img-element -- giao diện Keystatic không chạy next/image
      mark: () => <img src="/images/brand/logo-orange.png" alt="" width={24} height={24} />,
    },
    // Xếp theo tần suất sửa: mục hay thêm mới lên đầu, hồ sơ ít đổi xuống cuối.
    navigation: {
      "Hay cập nhật": ["posts", "shots"],
      "Tác phẩm": ["projects", "interactions", "lab"],
      "Hồ sơ (ít sửa)": ["aboutVi", "aboutEn", "profile", "experience", "education", "cv"],
    },
  },
  collections: {
    projects: collection({
      previewUrl: "/api/xem-truoc?section=projects&slug={slug}",
      // Cột trong danh sách: bấm tiêu đề cột "Nội dung mẫu" để gom các mục còn phải thay (true) lên đầu.
      columns: ["handle", "status", "sample"],
      label: "Dự án thực tế",
      path: "content/projects/*/",
      slugField: "handle",
      format: { data: "yaml" },
      schema: {
        handle,
        title: bi("Tên dự án"),
        lead: bi("Đoạn dẫn (2 đến 3 câu)", { multiline: true, description: LEAD_NOTE }),
        client: fields.text({ label: "Khách hàng", validation: { length: { min: 1 } } }),
        personal: fields.checkbox({ label: "Dự án cá nhân", description: "Bật thì thẻ và trang hiện \"Dự án cá nhân\" thay tên khách hàng." }),
        role: bi("Vai trò"),
        team: biOptional("Đội ngũ"),
        start: month("Bắt đầu"),
        end: month("Kết thúc (trống là đang làm)", false),
        platforms: fields.multiselect({
          label: "Nền tảng",
          options: ["web", "ios", "android", "desktop", "design-system"].map((v) => ({ label: v, value: v })),
        }),
        industry: fields.select({
          label: "Lĩnh vực",
          options: ["fintech", "ecommerce", "education", "health", "entertainment", "saas", "marketing", "other"].map((v) => ({ label: v, value: v })),
          defaultValue: "other",
        }),
        services: fields.multiselect({
          label: "Dịch vụ",
          options: ["research", "ux", "ui", "design-system", "prototype", "motion", "frontend"].map((v) => ({ label: v, value: v })),
        }),
        tools: fields.array(fields.text({ label: "Công cụ" }), { label: "Công cụ", itemLabel: (p) => p.value }),
        cover: image("projects", "Ảnh bìa (16:10)"),
        coverAlt: bi("Mô tả ảnh bìa"),
        ogImage: fields.image({
          label: "Ảnh khi chia sẻ link (4:3, không bắt buộc)",
          description: `Trống thì dùng ảnh bìa. ${IMG_NOTE}`,
          directory: "public/images/projects",
          publicPath: "/images/projects/",
        }),
        metrics: fields.array(fields.object({ value: fields.text({ label: "Số" }), label: bi("Nhãn") }), {
          label: "Số liệu (tối đa 3)",
          itemLabel: (p) => p.fields.value.value,
          validation: { length: { max: 3 } },
        }),
        links: fields.array(fields.object({ label: bi("Nhãn"), url: fields.url({ label: "URL" }) }), {
          label: "Link",
          itemLabel: (p) => p.fields.url.value ?? "",
        }),
        featured,
        order,
        status,
        sample,
        "body-vi": body("VI"),
        "body-en": body("EN"),
      },
    }),
    shots: collection({
      previewUrl: "/api/xem-truoc?section=shots&slug={slug}",
      // Cột trong danh sách: bấm tiêu đề cột "Nội dung mẫu" để gom các mục còn phải thay (true) lên đầu.
      columns: ["handle", "status", "sample"],
      label: "Khoảnh khắc thiết kế",
      path: "content/shots/*/",
      slugField: "handle",
      format: { data: "yaml" },
      schema: {
        handle,
        title: bi("Tên", { en: false }),
        kind: fields.select({
          label: "Loại",
          options: [
            { label: "Shot", value: "shot" },
            { label: "Màn hình", value: "screen" },
            { label: "Ý tưởng", value: "idea" },
            { label: "Chuyển động", value: "motion" },
          ],
          defaultValue: "shot",
        }),
        note: biOptional("Ghi chú", true, `Để trống cả hai nếu không dùng. ${LEAD_NOTE}`),
        media: fields.array(fields.object({ image: image("shots", "Ảnh"), alt: bi("Mô tả ảnh", { en: false }) }), {
          label: "Ảnh",
          itemLabel: (p) => p.fields.alt.fields.vi.value,
          validation: { length: { min: 1 } },
        }),
        date: fields.date({ label: "Ngày", validation: { isRequired: true } }),
        tags,
        project: fields.text({ label: "Slug dự án liên quan" }),
        sourceUrl: fields.url({ label: "Link nguồn (Dribbble, Figma...)" }),
        featured,
        status,
        sample,
      },
    }),
    interactions: collection({
      previewUrl: "/api/xem-truoc?section=interactions&slug={slug}",
      // Cột trong danh sách: bấm tiêu đề cột "Nội dung mẫu" để gom các mục còn phải thay (true) lên đầu.
      columns: ["handle", "status", "sample"],
      label: "Hiệu ứng tương tác",
      path: "content/interactions/*/",
      slugField: "handle",
      format: { data: "yaml" },
      schema: {
        handle,
        title: bi("Tên"),
        lead: bi("Đoạn dẫn", { multiline: true, description: LEAD_NOTE }),
        demo: fields.text({ label: "Tên component demo", description: "Khai báo trong src/components/demos" }),
        thumbnail: image("interactions", "Ảnh đại diện"),
        tech: fields.multiselect({
          label: "Kỹ thuật",
          options: ["css", "react", "canvas", "svg", "webgl", "view-transitions"].map((v) => ({ label: v, value: v })),
        }),
        sourceUrl: fields.url({ label: "Link mã nguồn" }),
        date: fields.date({ label: "Ngày", validation: { isRequired: true } }),
        featured,
        status,
        sample,
        "body-vi": body("VI"),
        "body-en": body("EN"),
      },
    }),
    posts: collection({
      previewUrl: "/api/xem-truoc?section=posts&slug={slug}",
      // Cột trong danh sách: bấm tiêu đề cột "Nội dung mẫu" để gom các mục còn phải thay (true) lên đầu.
      columns: ["handle", "status", "sample"],
      label: "Bài viết",
      path: "content/posts/*/",
      slugField: "handle",
      format: { data: "yaml" },
      schema: {
        handle,
        title: bi("Tiêu đề", { en: false }),
        lead: bi("Đoạn dẫn (2 đến 3 câu)", { multiline: true, en: false, description: LEAD_NOTE }),
        category: fields.select({
          label: "Chủ đề",
          options: [
            { label: "Sự nghiệp", value: "su-nghiep" },
            { label: "Cuộc sống", value: "cuoc-song" },
            { label: "Thiết kế", value: "thiet-ke" },
            { label: "Code", value: "code" },
          ],
          defaultValue: "thiet-ke",
        }),
        tags,
        cover: fields.image({ label: "Ảnh bìa", description: IMG_NOTE, directory: "public/images/posts", publicPath: "/images/posts/" }),
        coverAlt: biOptional("Mô tả ảnh bìa"),
        date: fields.date({ label: "Ngày đăng", validation: { isRequired: true } }),
        updated: fields.date({ label: "Ngày cập nhật" }),
        featured,
        status,
        sample,
        projects: fields.array(fields.relationship({ label: "Dự án", collection: "projects" }), {
          label: "Dự án liên quan",
          description: "Bài sẽ hiện ở mục \"Bài viết liên quan\" cuối case study, chỉ khi bài đã đăng (Published).",
          itemLabel: (p) => p.value ?? "Chọn dự án",
        }),
        ideas: fields.text({
          label: "Ý chính (Claude viết thành bài)",
          multiline: true,
          description:
            "Ghi vài ý, trải nghiệm thật, số liệu bạn có; để Trạng thái là Nháp. Claude đọc trường này và viết thành bài. Không hiện trên web, nhưng repo công khai nên đừng ghi điều riêng tư.",
        }),
        "body-vi": body("VI"),
        "body-en": body("EN"),
      },
    }),
    lab: collection({
      previewUrl: "/api/xem-truoc?section=lab&slug={slug}",
      // Cột trong danh sách: bấm tiêu đề cột "Nội dung mẫu" để gom các mục còn phải thay (true) lên đầu.
      columns: ["name", "status", "sample"],
      label: "Dự án cá nhân",
      path: "content/lab/*/",
      slugField: "name",
      format: { data: "yaml" },
      schema: {
        name: fields.slug({ name: { label: "Tên" } }),
        tagline: bi("Mô tả ngắn"),
        url: fields.url({ label: "Link web", validation: { isRequired: true } }),
        repoUrl: fields.url({ label: "Link mã nguồn" }),
        thumbnail: image("lab", "Ảnh đại diện"),
        thumbnailAlt: bi("Mô tả ảnh"),
        logo: fields.image({ label: "Logo", description: IMG_NOTE, directory: "public/images/lab", publicPath: "/images/lab/" }),
        category: fields.select({
          label: "Nhóm",
          options: ["icons", "design-system", "components", "learning", "prompts", "tools"].map((v) => ({ label: v, value: v })),
          defaultValue: "tools",
        }),
        state: fields.select({
          label: "Tình trạng",
          options: [
            { label: "Đang chạy", value: "live" },
            { label: "Beta", value: "beta" },
            { label: "Đang làm", value: "building" },
          ],
          defaultValue: "live",
        }),
        launchedAt: month("Ra mắt"),
        tech: fields.array(fields.text({ label: "Công nghệ" }), { label: "Công nghệ", itemLabel: (p) => p.value }),
        featured,
        order,
        status,
        sample,
      },
    }),
  },
  singletons: {
    profile: singleton({
      label: "Hồ sơ",
      path: "content/singletons/profile",
      format: { data: "yaml" },
      schema: {
        name: fields.text({ label: "Họ tên" }),
        firstName: bi("Tên gọi"),
        headline: bi("Dòng giới thiệu"),
        intro: bi("Giới thiệu", { multiline: true }),
        values: fields.array(bi("Câu"), { label: "Câu châm ngôn", itemLabel: (p) => p.fields.vi.value }),
        avatar: fields.image({ label: "Ảnh chân dung", description: IMG_NOTE, directory: "public/images/brand", publicPath: "/images/brand/", validation: { isRequired: true } }),
        avatarAlt: bi("Mô tả ảnh chân dung"),
        location: bi("Nơi ở"),
        availability: fields.select({
          label: "Nhận dự án",
          options: [
            { label: "Đang nhận", value: "open" },
            { label: "Nhận ít", value: "limited" },
            { label: "Đang kín lịch", value: "busy" },
          ],
          defaultValue: "open",
        }),
        email: fields.text({ label: "Email" }),
        socials: fields.array(
          fields.object({
            platform: fields.select({
              label: "Mạng",
              options: ["linkedin", "behance", "dribbble", "github", "x", "threads", "facebook"].map((v) => ({ label: v, value: v })),
              defaultValue: "linkedin",
            }),
            url: fields.url({ label: "URL", validation: { isRequired: true } }),
          }),
          { label: "Mạng xã hội", itemLabel: (p) => p.fields.platform.value },
        ),
        stats: fields.array(fields.object({ value: fields.text({ label: "Số" }), label: bi("Nhãn") }), { label: "Số liệu", itemLabel: (p) => p.fields.value.value }),
        process: fields.array(fields.object({ title: bi("Bước"), text: bi("Mô tả", { multiline: true }) }), {
          label: "Cách mình làm việc",
          itemLabel: (p) => p.fields.title.fields.vi.value,
        }),
        skills: fields.array(fields.object({ group: bi("Nhóm"), items: fields.array(fields.text({ label: "Kỹ năng" }), { label: "Kỹ năng", itemLabel: (p) => p.value }) }), {
          label: "Kỹ năng",
          itemLabel: (p) => p.fields.group.fields.vi.value,
        }),
        sample,
      },
    }),
    experience: singleton({
      label: "Kinh nghiệm",
      path: "content/singletons/experience",
      format: { data: "yaml" },
      schema: {
        items: fields.array(
          fields.object({
            company: fields.text({ label: "Công ty" }),
            logo: fields.image({ label: "Logo", description: IMG_NOTE, directory: "public/images/companies", publicPath: "/images/companies/" }),
            companyUrl: fields.url({ label: "Website" }),
            role: bi("Vị trí"),
            start: month("Bắt đầu"),
            end: month("Kết thúc (trống là hiện tại)", false),
            location: biOptional("Nơi làm"),
            summary: bi("Tóm tắt", { multiline: true }),
            highlights: fields.array(bi("Điểm nổi bật", { multiline: true }), { label: "Điểm nổi bật", itemLabel: (p) => p.fields.vi.value }),
          }),
          { label: "Công việc", itemLabel: (p) => p.fields.company.value },
        ),
        sample,
      },
    }),
    education: singleton({
      label: "Học vấn",
      path: "content/singletons/education",
      format: { data: "yaml" },
      schema: {
        schools: fields.array(
          fields.object({ school: bi("Trường"), degree: bi("Bằng"), start: month("Bắt đầu"), end: month("Kết thúc"), note: biOptional("Ghi chú") }),
          { label: "Trường", itemLabel: (p) => p.fields.school.fields.vi.value },
        ),
        certifications: fields.array(
          fields.object({ name: fields.text({ label: "Tên" }), issuer: fields.text({ label: "Nơi cấp" }), date: month("Tháng"), url: fields.url({ label: "Link" }) }),
          { label: "Chứng chỉ", itemLabel: (p) => p.fields.name.value },
        ),
        sample,
      },
    }),
    cv: singleton({
      label: "CV",
      path: "content/singletons/cv",
      format: { data: "yaml" },
      schema: {
        pdfVi: fields.text({ label: "File PDF tiếng Việt", description: "/cv/ten-file.pdf (tạo bằng npm run cv:pdf)" }),
        pdfEn: fields.text({ label: "File PDF tiếng Anh" }),
        updatedAt: fields.date({ label: "Cập nhật", validation: { isRequired: true } }),
        summary: bi("Tóm tắt", { multiline: true }),
      },
    }),
    aboutVi: singleton({
      label: "Giới thiệu (VI)",
      path: "content/singletons/about-vi",
      format: { contentField: "content" },
      schema: { content: body("VI") },
    }),
    aboutEn: singleton({
      label: "Giới thiệu (EN)",
      path: "content/singletons/about-en",
      format: { contentField: "content" },
      schema: { content: body("EN") },
    }),
  },
})
