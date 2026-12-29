// Wie ch/blog/blog.11tydata.js, aber fuer die Artikel unter /de/blog/.
const base = require("../../ch/blog/blog.11tydata.js");
const { COUNTRIES } = require("../../_11ty/countries.js");

module.exports = {
  ...base,
  tags: "blogDe",
  country: COUNTRIES.de,
  permalink: (data) => `/de/blog/${data.page.fileSlug}/`,
  eleventyComputed: {
    ...base.eleventyComputed,
    jsonLd: (data) => {
      const ld = base.eleventyComputed.jsonLd(data);
      delete ld.image;
      return ld;
    },
    jsonLdBreadcrumb: (data) => ({
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Startseite", item: `${data.site.url}/de/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${data.site.url}/de/blog/` },
        { "@type": "ListItem", position: 3, name: data.headline, item: `${data.site.url}${data.page.url}` },
      ],
    }),
  },
};
