import React from "react"
import ReactDOM from "react-dom/client"
import "./index.css"

const isSecretRankingPage =
  window.location.pathname.replace(/\/+$/, "") === "/ranking"
const RootPage = React.lazy(() =>
  isSecretRankingPage ? import("./EasterEggRanking") : import("./App"),
)

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <React.Suspense fallback={null}>
      <RootPage />
    </React.Suspense>
  </React.StrictMode>,
)
