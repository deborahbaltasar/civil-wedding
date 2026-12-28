<div align="center">
  <img src="readme-assets/adventure-book.gif" width="100%" alt="Nosso Livro de Aventuras — Deborah e João Filipe. Uma capa de scrapbook com balões em tons suaves carregando um cartaz de papel com a frase “the story continues”." />

  <p><a href="README.md">English</a> · <a href="README.pt-BR.md"><strong>Português</strong></a></p>
  <p><a href="#a-historia">A história</a> · <a href="#dentro-do-livro">A experiência</a> · <a href="#feito-com">A construção</a> · <a href="#rodar-localmente">Rodar localmente</a></p>

  <h1>Um site de casamento bonito demais para ser esquecido.</h1>
  <p>Por isso, virou portfólio, diário das nossas aventuras e um lugar para os capítulos que ainda vamos viver.</p>
  <p><code>React 19</code> <code>TypeScript</code> <code>Vite</code> <code>Tailwind CSS 4</code> <code>Supabase</code></p>
  <sub>Prefere a capa parada? <a href="readme-assets/adventure-book.png">Abra a versão sem animação.</a></sub>
</div>

---

<a id="a-historia"></a>

## Começou com um casamento. Ficou pela história.

Criei este site para o nosso casamento civil. Ele tinha a data, os detalhes, uma lista de presentes e alguns segredos para os convidados mais curiosos. Sim, a noiva é desenvolvedora. Sim, tinha easter egg. E sim, encontrar as surpresinhas podia render um mimo no grande dia.

Aí o casamento passou. E eu não estava pronta para fechar a aba de algo feito com tanto carinho.

O convite virou lembrança. O site passou a fazer parte do meu portfólio. E o nosso livro de aventuras continuou aberto: para as viagens que fizemos, as fotos que ainda vão chegar, a vida que estamos construindo e, quem sabe, um casamento religioso um dia.

**Desde 2017 e contando.**

| Primeiro capítulo | Segundo capítulo | As próximas páginas |
| :--- | :--- | :--- |
| Um convite para o nosso casamento civil. | Uma lembrança viva e um projeto pessoal de desenvolvimento. | Mais fotos, mais aventuras e mais coisas para fazer juntos. |

<a id="dentro-do-livro"></a>

## Um pedacinho do nosso livro

Texturas de papel, pequenas rotações, washi tape, detalhes manuscritos e fotografias que parecem presas à página. Toda a experiência segue a linguagem visual de um scrapbook.

<p align="center">
  <img src="public/images/casamento-carro.png" width="620" alt="Ilustração usada no site: Deborah, João Filipe e Hulk juntos em um carro de casamento sob um conjunto de balões em tons suaves." />
  <br />
  <sub>O casamento foi um capítulo. A aventura é o livro inteiro.</sub>
</p>

<table>
  <tr>
    <td width="50%" align="center">
      <img src="public/photos/historia-1-horizontal.png" width="100%" alt="Deborah e João Filipe se beijando entre montanhas nevadas, na foto da seção Nossa História." />
      <br /><sub>A nossa história, em fotografias.</sub>
    </td>
    <td width="50%" align="center">
      <img src="public/photos/aventura-8.jpg" width="100%" alt="Deborah e João Filipe em um balanço iluminado em Lisboa, em uma foto da galeria de aventuras." />
      <br /><sub>As nossas aventuras, um lugar de cada vez.</sub>
    </td>
  </tr>
</table>

*Fotografias e ilustrações que fazem parte do site.*

### Os detalhes que deixam tudo com a nossa cara

- **Nossa História → Aventuras → Casamento Civil → Lista de Presentes → Nosso Futuro.** Uma navegação que acompanha a vida do site.
- **Português, English, Español.** As bandeiras ao lado do seletor de tema trocam a interface e lembram o idioma escolhido, inclusive na página do ranking.
- **Temas claro e escuro.** O mesmo scrapbook, em outro clima.
- **Uma Central dos Easter Eggs.** As oito surpresas originais podem ser revisitadas pelos ícones em `/ranking`. Os mimos do casamento ficaram na lembrança. Quem sabe até uma próxima… 😉
- **Um espaço para o álbum do casamento.** A modal está pronta; as fotografias vão chegar em uma próxima atualização.
- **Uma lista de presentes encerrada.** O agradecimento e os controles desativados guardam esse capítulo do casamento.
- **Lugar para o que vem depois.** Viagens, Hulk, conquistas, família e envelhecer juntos.

<details>
  <summary><strong>Um bilhetinho da noiva dev</strong></summary>

Os mimos não eram o único motivo para explorar. Eu queria que os convidados sentissem que cada cantinho tinha sido feito para eles: um balão para estourar, outro tema para testar, uma fotografia para olhar com calma, um segredo esperando para ser descoberto.

Agora que o casamento civil passou, as surpresinhas moram na Central, sem interromper a página principal. Ainda dá para dar uma curiada. Os mimos, porém, já tiveram seu momento. :(

</details>

<a id="feito-com"></a>

## A construção por trás do scrapbook

Este projeto reúne design visual, desenvolvimento frontend, acessibilidade, tradução e uma integração real de pagamentos criada para o evento original.

| Parte | O que faz |
| :--- | :--- |
| React 19 + TypeScript | Páginas em componentes, detalhes interativos e modais com o visual do projeto. |
| Vite + Tailwind CSS 4 | Desenvolvimento, build, layouts responsivos e o sistema visual do scrapbook. |
| CSS + SVG | Elementos botânicos, recortes de papel, balões, efeitos de hover e animações com suporte à redução de movimento. |
| Um provedor compartilhado de idioma | Traduções em inglês e espanhol junto do português original, datas e valores localizados e preferência de idioma salva. |
| Supabase | Informações compartilhadas dos presentes e ranking dos Easter Eggs. |
| Supabase Edge Functions + Asaas | Checkout Pix original, validação de webhooks, reconciliação de status e liberação de reservas. A interface atual já encerrou os presentes. |

A capa animada deste README é um GIF, para funcionar diretamente no GitHub. Há um link para a alternativa estática no início.

<a id="rodar-localmente"></a>

## Abra o livro por aí

```bash
pnpm install
cp .env.example .env.local
pnpm run dev
```

A porta padrão de desenvolvimento é `8443`. Se já houver um servidor de desenvolvimento rodando, ele pode ser reutilizado.

Para os dados conectados dos presentes e o ranking, preencha a configuração pública do Supabase em `.env.local`:

```dotenv
VITE_SUPABASE_URL=https://SEU-PROJETO.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=SUA_CHAVE_PUBLICA_PUBLISHABLE
```

Sem essa configuração, a página principal pode usar os dados locais dos presentes; o ranking conectado depende do Supabase. As credenciais do servidor pertencem aos secrets das Edge Functions. As convenções de desenvolvimento e integração estão no [AGENTS.md](AGENTS.md).

### Validações

```bash
pnpm run test:i18n
pnpm exec tsc --noEmit
pnpm run build
git diff --check
```

A verificação de tradução cobre os três idiomas, a navegação, os textos dos presentes, o álbum, o ranking e as oito modais de Easter Eggs.

### Alguns lugares para explorar no código

| Arquivo | O que tem lá |
| :--- | :--- |
| [src/App.tsx](src/App.tsx) | Os capítulos principais do scrapbook e a modal do álbum de casamento. |
| [src/index.css](src/index.css) | Papéis, cores, temas, responsividade e animações. |
| [src/components/SiteControls.tsx](src/components/SiteControls.tsx) | As bandeiras dos idiomas e o seletor de tema. |
| [src/i18n/](src/i18n/) | O estado compartilhado de idioma e o catálogo de traduções. |
| [src/EasterEggRanking.tsx](src/EasterEggRanking.tsx) | A Central, o ranking e a explicação das surpresas originais. |
| [supabase/functions/](supabase/functions/) | A lógica de pagamentos e reservas do evento, no servidor. |

## Este livro tem autora

Feito com amor, código e algumas surpresinhas escondidas por **Deborah Baltasar**, para **Deborah & João Filipe**.

As fotografias, os pequenos detalhes e as memórias vieram do nosso próprio livro de aventuras.

<p align="center">
  <img src="public/images/closing-adventure-watercolor.png" width="680" alt="A ilustração em aquarela que encerra o site: Deborah e João Filipe caminhando juntos entre montanhas." />
  <br />
  <strong>O melhor ainda está por vir. ♡</strong>
</p>
