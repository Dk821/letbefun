import { writeFileSync } from 'node:fs'
import { robotsTxt, sitemapEntries, sitemapXml } from './seo-files.mjs'

writeFileSync(new URL('../public/sitemap.xml', import.meta.url), sitemapXml())
writeFileSync(new URL('../public/robots.txt', import.meta.url), robotsTxt())
console.log(`sitemap.xml and robots.txt written with ${sitemapEntries().length} URLs`)
