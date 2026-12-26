// Run against a local production build with "node scripts/check-seo.mjs [origin]".
import assert from 'node:assert/strict';
import { PLANS, DELIVERY, MAX_PLAN_PRICE, MIN_PLAN_PRICE } from '../lib/plans.ts';

const local = new URL(process.argv[2] || 'http://127.0.0.1:3000');
const site = 'https://www.studio-on.org';
async function read(path) {
  const res = await fetch(new URL(path, local), { redirect: 'manual', headers: { 'User-Agent': 'Googlebot' } });
  assert.equal(res.status, 200, path);
  return res.text();
}

const sitemap = await read('/sitemap.xml');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => new URL(m[1]));
const pages = new Map();
const titles = new Set();
const descriptions = new Set();
for (const url of urls) {
  assert.equal(url.origin, site);
  const html = await read(url.pathname);
  const body = html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '').replaceAll('<!-- -->', '');
  const text = body.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  const schema = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(m => JSON.parse(m[1]));
  assert.equal((body.match(/<h1\b/g) || []).length, 1, url.pathname);
  assert.equal((body.match(/rel="canonical"/g) || []).length, 1, url.pathname);
  assert.equal(new URL(body.match(/rel="canonical" href="([^"]+)"/)?.[1]).href, url.href, url.pathname);
  assert.equal(new URL(body.match(/property="og:url" content="([^"]+)"/)?.[1]).href, url.href, url.pathname);
  assert.doesNotMatch(body, /name="robots" content="[^"]*noindex/);
  assert.doesNotMatch(html, /https:\/\/studio-on\.org\b/);
  assert.ok(schema.some(item => item['@id'] === site + '/#studio'), url.pathname);
  const title = body.match(/<title>(.+?)<\/title>/)?.[1];
  const description = body.match(/name="description" content="([^"]+)"/)?.[1];
  assert.ok(title && description && !titles.has(title) && !descriptions.has(description), url.pathname);
  titles.add(title);
  descriptions.add(description);
  pages.set(url.pathname, { body, text, schema });
}
assert.equal(pages.size, urls.length);
const robots = await read('/robots.txt');
assert.ok(robots.includes('Sitemap: ' + site + '/sitemap.xml'));
const guide = await read('/llms.txt');
const home = pages.get('/').body;
for (const plan of PLANS) {
  const path = '/plan/' + plan.slug;
  const { body, text, schema } = pages.get(path);
  const service = schema.find(item => item['@type'] === 'Service');
  assert.ok(home.includes('href="' + path + '"'), path);
  assert.ok(body.includes('href="/book?plan=' + plan.slug + '"'), path);
  assert.equal(service.offers.price, plan.price);
  assert.equal(service.offers.priceCurrency, 'USD');
  assert.equal(service.offers.url, site + path);
  assert.ok(text.includes('$' + plan.price) && text.includes(plan.photoCount) && text.includes(DELIVERY), path);
  const row = guide.split('\n').find(line => line.includes(site + path + ')'));
  assert.ok(row?.includes('$' + plan.price + ' USD') && row.includes(plan.photoCount.toLowerCase()), path);
}
assert.ok(guide.includes(DELIVERY));
for (const [path, { body, schema }] of pages) {
  if (!path.startsWith('/locations/')) continue;
  const service = schema.find(item => item['@type'] === 'Service');
  if (['/locations/shibuya', '/locations/shinjuku'].includes(path)) {
    assert.ok(home.includes('href="' + path + '"'));
    assert.equal(service.offers.lowPrice, MIN_PLAN_PRICE);
    assert.equal(service.offers.highPrice, MAX_PLAN_PRICE);
    assert.equal(service.offers.offerCount, PLANS.length);
    for (const plan of PLANS) assert.ok(body.includes('href="/plan/' + plan.slug + '"'));
  } else {
    assert.ok(!service?.offers && body.includes('href="mailto:'), path);
  }
}
// Verify the initial HTML seen by crawlers and visitors without JavaScript.
const shibuya = pages.get('/locations/shibuya');
const offers = shibuya.schema.find(item => item['@type'] === 'Service').offers.offers;
assert.equal(offers.length, PLANS.length);
for (const plan of PLANS) {
  const offer = offers.find(item => item.name === plan.name);
  assert.equal(offer.price, plan.price);
  assert.equal(offer.priceCurrency, 'USD');
  assert.equal(offer.url, site + '/plan/' + plan.slug);
  assert.ok(shibuya.body.includes('href="/book?plan=' + plan.slug + '"'));
  assert.ok(shibuya.text.includes('$' + plan.price));
}
const questions = shibuya.schema.find(item => item['@type'] === 'FAQPage').mainEntity;
assert.ok(questions.length > 0);
for (const question of questions) {
  assert.ok(shibuya.text.includes(question.name));
  assert.ok(shibuya.text.includes(question.acceptedAnswer.text));
}
assert.ok(shibuya.text.includes(DELIVERY));

const hub = pages.get('/guides');
assert.ok(home.includes('href="/guides"'));
const list = hub.schema.find(item => item['@type'] === 'CollectionPage').mainEntity.itemListElement;
const paths = list.map(item => new URL(item.url).pathname);
assert.equal(new Set(paths).size, 8);
assert.equal(pages.size, paths.length + 17);
assert.ok(guide.includes(site + '/guides)'));
for (const path of paths) {
  assert.ok(hub.body.includes(`href="${path}"`), path);
  assert.ok(guide.includes(site + path + ')'), path);
  const { text, body, schema } = pages.get(path);
  const article = schema.find(item => item['@type'] === 'Article');
  assert.equal(article.mainEntityOfPage, site + path);
  assert.ok(text.includes(article.headline));
  assert.equal(article.author['@id'], site + '/#studio');
  assert.equal(schema.find(item => item['@type'] === 'BreadcrumbList').itemListElement.at(-1).item, site + path);
  const faq = schema.find(item => item['@type'] === 'FAQPage').mainEntity;
  assert.ok(faq.length >= 2);
  for (const item of faq) {
    assert.ok(text.includes(item.name) && text.includes(item.acceptedAnswer.text), item.name);
  }
  assert.ok(article.mentions.length > 0);
  for (const service of article.mentions) {
    const plan = PLANS.find(plan => service.url === site + '/plan/' + plan.slug);
    assert.ok(plan && body.includes(`href="/plan/${plan.slug}"`) && body.includes(`href="/book?plan=${plan.slug}"`), path);
  }
}
for (const { body } of pages.values()) {
  for (const [, target] of body.matchAll(/href="(\/guides[^"#?]*)"/g)) assert.ok(pages.has(target), target);
}
const pricing = pages.get('/guides/tokyo-photoshoot-prices');
for (const plan of PLANS) {
  const row = pricing.body.split('<li').find(part => part.includes(`href="/book?plan=${plan.slug}"`));
  assert.ok(row.includes('For two $' + (plan.price + plan.extraPersonPrice)), plan.name);
  if (plan.slug !== 'couple') assert.ok(row.includes('Solo $' + plan.price));
  assert.ok(row.includes(plan.photoCount.toLowerCase()));
}
assert.ok(pages.get('/guides/tokyo-surprise-proposal').body.includes('href="mailto:'));
console.log(`Passed: ${pages.size} sitemap pages, ${paths.length} guides, ${PLANS.length} plans, price totals, location offers, robots.txt and llms.txt.`);
