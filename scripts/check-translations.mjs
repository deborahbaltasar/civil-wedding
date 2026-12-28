import assert from "node:assert/strict"
import { readFile } from "node:fs/promises"
import ts from "typescript"
import { createServer } from "vite"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"

// Compile the actual pages without starting an HTTP server or calling Supabase.
const server = await createServer({
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
  appType: "custom",
})
const originalWindow = globalThis.window
try {
  const { default: LanguageProvider, translate } = await server.ssrLoadModule("/src/i18n/LanguageProvider.tsx")
  const { messages } = await server.ssrLoadModule("/src/i18n/messages.ts")
  const { default: App } = await server.ssrLoadModule("/src/App.tsx")
  const { default: Ranking } = await server.ssrLoadModule("/src/EasterEggRanking.tsx")
  const { default: RewardModal } = await server.ssrLoadModule("/src/components/RewardModal.tsx")
  const { easterEggs } = await server.ssrLoadModule("/src/data/easterEggs.ts")
  const { defaultGifts } = await server.ssrLoadModule("/src/data/gifts.ts")
  const { giftStores } = await server.ssrLoadModule("/src/data/giftStores.ts")

  const normalize = (text) => text.replace(/\s+/g, " ").trim()
  const placeholders = (text) => [...new Set(text.match(/\{\w+\}/g) ?? [])].sort()
  const requireTranslation = (text) => {
    assert.ok(messages[normalize(text)], `Missing translation: ${text}`)
  }
  for (const [source, translations] of Object.entries(messages)) {
    for (const language of ["en", "es"]) {
      assert.ok(translations[language]?.trim(), `Empty ${language} translation: ${source}`)
      assert.deepEqual(placeholders(translations[language]), placeholders(source), `Invalid placeholders (${language}): ${source}`)
    }
  }

  // Catch missing entries whenever visible JSX copy is added to either page.
  for (const file of ["src/App.tsx", "src/EasterEggRanking.tsx", "src/components/RewardModal.tsx", "src/components/BalloonCelebration.tsx", "src/components/SiteControls.tsx"]) {
    const source = ts.createSourceFile(file, await readFile(file, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
    function visit(node) {
      if (ts.isFunctionDeclaration(node) && ["GiftReservationModal", "QuotaConfirmation", "CancelReservationDialog"].includes(node.name?.text)) return
      if (ts.isJsxText(node) && /[A-Za-zÀ-ÖØ-öø-ÿ]/.test(node.text)) {
        assert.fail(`Untranslated JSX text in ${file}: ${node.text.trim()}`)
      }
      if (ts.isCallExpression(node) && node.expression.getText(source) === "t" && ts.isStringLiteral(node.arguments[0])) {
        requireTranslation(node.arguments[0].text)
      }
      // Labels and descriptions read from arrays must be covered too. Keep place names intact.
      if (ts.isPropertyAssignment(node) && ["label", "alt"].includes(node.name.getText(source)) && ts.isStringLiteral(node.initializer)) {
        const text = node.initializer.text
        if (!text.includes(",") && !/\.(jpg|png)$/.test(text)) requireTranslation(text)
      }
      ts.forEachChild(node, visit)
    }
    visit(source)
  }
  for (const gift of defaultGifts) {
    requireTranslation(gift.title)
    requireTranslation(gift.description)
  }
  for (const egg of easterEggs) {
    requireTranslation(egg.title)
    requireTranslation(egg.message)
  }
  for (const store of giftStores) requireTranslation(store.description)

  const expected = {
    pt: ["Nossa História", "Aventuras", "Casamento Civil", "Lista de Presentes", "Nosso Futuro"],
    en: ["Our Story", "Adventures", "Civil Wedding", "Gift Registry", "Our Future"],
    es: ["Nuestra Historia", "Aventuras", "Boda Civil", "Lista de Regalos", "Nuestro Futuro"],
  }
  for (const language of ["pt", "en", "es"]) {
    globalThis.window = { localStorage: { getItem: (key) => key === "wedding-language" ? language : null } }
    const render = (component, props) => renderToStaticMarkup(createElement(LanguageProvider, null, createElement(component, props)))
    const main = render(App)
    const ranking = render(Ranking)
    const activeFlag = new RegExp(`lang="${language}"[^>]*aria-pressed="true"`)
    assert.ok(main.includes('src="/images/future-note-framed.png"'))
    assert.match(main, activeFlag)
    assert.match(ranking, activeFlag)
    assert.equal((main.match(/aria-pressed="true"/g) ?? []).length, 1)
    const navigation = main.match(/<a[^>]*href="#(?:historia|aventuras|casamento|presentes|planos)"[\s\S]*?<\/a>/g).map((link) => link.replace(/<[^>]+>/g, ""))
    assert.deepEqual(navigation, expected[language])
    assert.ok(main.includes(translate(language, "Declaro encerrada a temporada de presentes ao casal!")))
    assert.ok(main.includes(translate(language, "Em breve, as fotos desse dia tão especial.")))
    assert.ok(ranking.includes(translate(language, "Hall dos Easter Eggs")))
    assert.ok(ranking.includes(translate(language, "O que é isso?")))
    for (const egg of easterEggs) {
      assert.ok(ranking.includes(`aria-label="${translate(language, egg.title)}"`))
      const modal = render(RewardModal, { reward: egg, isEasterEgg: true, preview: true, onClose: () => {} })
      // Render the expected text through React so apostrophes have the same HTML escaping.
      const message = renderToStaticMarkup(createElement("p", null, translate(language, egg.message))).slice(3, -4)
      assert.ok(modal.includes(message), `Wrong ${language} modal: ${egg.id}`)
      assert.ok(modal.includes(translate(language, "Fechar lembrança ♡")))
      assert.ok(!modal.includes("easter-egg-reward-code"))
    }
    for (const gift of defaultGifts) {
      const title = renderToStaticMarkup(createElement("span", null, translate(language, gift.title))).slice(6, -7)
      assert.ok(main.includes(title), `Missing ${language} gift: ${gift.id}`)
    }
    assert.equal(translate(language, "Faltam {value0} cotas de {value1}", { value0: 2, value1: 5 }).includes("{value"), false)
    console.log(`${language}: navigation, gift registry, album, ranking and all eight modals passed`)
  }
  // Invalid or unavailable storage must leave the site usable in Portuguese.
  for (const getItem of [() => "unknown", () => { throw new Error("Storage unavailable") }]) {
    globalThis.window = { localStorage: { getItem } }
    const main = renderToStaticMarkup(createElement(LanguageProvider, null, createElement(App)))
    assert.match(main, /lang="pt"[^>]*aria-pressed="true"/)
  }
  console.log(`Translation coverage passed: ${Object.keys(messages).length} bilingual entries`)
} finally {
  if (originalWindow === undefined) delete globalThis.window
  else globalThis.window = originalWindow
  await server.close()
}
