import React from "react"
import ReactDOM from "react-dom/client"
import "./index.css"
import LanguageProvider from "./i18n/LanguageProvider"

const isSecretRankingPage =
  window.location.pathname.replace(/\/+$/, "") === "/ranking"
const RootPage = React.lazy(() =>
  isSecretRankingPage ? import("./EasterEggRanking") : import("./App"),
)

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <LanguageProvider>
      <React.Suspense fallback={null}>
        <RootPage />
      </React.Suspense>
    </LanguageProvider>
  </React.StrictMode>,
)
