import type { RewardRegistration } from "./rewards"

export const easterEggs = [
  {
    id: "contemplative",
    title: "Visitante Contemplativo",
    icon: "⏳",
    accent: "#D6A5A0",
    tape: "#E4BBB6",
    message:
      "Cinco minutos?! Você parou mesmo para apreciar o trabalho da noiva dev. Isso merece uma recompensa! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "theme-tester",
    title: "Fiscal de Tema",
    icon: "◐",
    accent: "#91A9B2",
    tape: "#B9CED8",
    message:
      "A noiva dev preparou dois temas e você fez questão de testar os dois. Várias vezes. Sua dedicação aos testes de qualidade será recompensada! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo adocicado.",
  },
  {
    id: "twilight",
    title: "Criatura do Crepúsculo",
    icon: "☾",
    accent: "#8F869F",
    tape: "#B8AEC7",
    message:
      "O que você está fazendo acordado a essa hora? Enquanto quase todo mundo dormia, você encontrou um segredo escondido na madrugada. Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "desktop",
    title: "Convidado de Tela Grande",
    icon: "⌨",
    accent: "#91A9B2",
    tape: "#B9CED8",
    message:
      "Olha só, alguém veio apreciar o site em toda a sua glória e em tela grande! A noiva dev agradece. Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo adocicado.",
  },
  {
    id: "fast-deploy",
    title: "Mais Rápido que o Deploy",
    icon: "⚡",
    accent: "#C99B52",
    tape: "#E9D69B",
    message:
      "Eita, mas peraí… você é bem pontual, hein? Abriu o site nos primeiros dez minutos — mais rápido que muito deploy por aí! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "adventures",
    title: "Fiscal das Aventuras",
    icon: "⌁",
    accent: "#8E9A7B",
    tape: "#C4CFB3",
    message:
      "Você não veio só pelo convite: abriu as fotos e foi investigar nossas aventuras. A curiosidade será devidamente recompensada! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar uma foto Polaroid com quem você quiser.",
  },
  {
    id: "balloons",
    title: "Inimigo dos Balões",
    icon: "🎈",
    accent: "#D69A93",
    tape: "#E4BBB6",
    message:
      "Você viu uma decoração bonitinha. Seu cérebro viu três alvos. Parabéns: sua vontade de destruir balões será recompensada! Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
  {
    id: "listener",
    title: "Ouvinte de Carteirinha",
    icon: "♫",
    accent: "#C99B52",
    tape: "#E9D69B",
    message:
      "Você ouviu a música inteira, sem pausar e sem pular! Definitivamente entrou no clima da festa. Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo.",
  },
] as const

export const generousFriendAchievement = {
  id: "generous-friend",
  title: "Amigo(a) Rico(a)",
  icon: "💸",
  accent: "#C99B52",
  tape: "#E9D69B",
  message:
    "Três cotas ou mais?! Temos uma pessoa de posses entre os convidados! Você foi oficialmente promovido(a) a Amigo(a) Rico(a). Tire um print desta tela e mostre aos noivos no dia 08 para ganhar um mimo adocicado.",
} as const

export type EasterEggId = (typeof easterEggs)[number]["id"]
export type EasterEgg = (typeof easterEggs)[number]
export type RewardContent = EasterEgg | typeof generousFriendAchievement
export type RewardCodeState =
  | ({ status: "ready" } & Pick<
      RewardRegistration,
      "visitorCode" | "rewardCode"
    >)
  | { status: "loading" | "error" }
