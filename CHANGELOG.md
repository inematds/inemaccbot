# CHANGELOG

Versionamento `X.XX.YY`. Patch incrementa o `YY`; minor (feature ou mudança de
comportamento) incrementa o `XX` e CARREGA o `YY`, sem zerar; só major zera o
resto. A versão fica no `package.json` e é lida de lá no boot — não há segunda
cópia do número.

Começou em 2026-08-13, com o repo já em produção: o histórico anterior está no
`git log`, não aqui.

## 0.41.17 — 30/12/2026
- **Entra o `/rttx`** (`RTX#`, repo `rttx`): tema ou fala vira vídeo curto com abertura tipo thumb e o avatar do Nei em
  cima. Publica direto na fila do canal, sem `/aprovar`, como o `/r7ex` (Nei, 30/12/2026: "publica direto como o
  /r7ex"). Nada mudou no código do bot: só o catálogo (`config/fluxos.json`). Fases, prompt, `HELP.md` e a produção
  (timer `rttx-producao`) moram no repo `rttx`.

## 0.40.17 — 24/12/2026
- **Conta sem cota: o trabalho espera em vez de falhar** (Nei, 24/12: "o inemaccbot também espera a cota"). Vale para fase
  e skill rodadas pelo Claude ou Codex, e para script de domínio que pare na trava comum ("claude sem cota (até …)").
  Um aviso só por parada; reconfere a cada 30 min ou 1 min depois do horário de volta; desiste em 8 dias. `/cancelar` tira.
- Mesma trava de cota do v3, dos robôs e do exb: recusa vista por um vale para todos.
- Fase que parou no meio volta com a ordem de conferir o que já saiu antes de repetir.
- Claude e Codex abrem sem chave de API no ambiente, e a conta do Codex é lida na hora da chamada.
- Erro de motor mostra o fim da saída de erro, não o começo.

## 0.39.17 — 13/12/2026
- Cópia da skill `reel-edita-inema` em `skills/`, para quem clona o repo. O comando `reel:` continua lendo
  `~/.claude/skills/reel-edita-inema`; numa máquina nova, copie `skills/reel-edita-inema` para lá.

## 0.39.16 — 07/12/2026
- Caixa Docker da VPS: o repo foi renomeado para `inemaccbot-vps-docker`; README PT/EN/ES, `deploy/docker/README.md` e os avisos do `guia/docker` apontam para o endereço novo.

## 0.39.15 — 07/12/2026
- **A caixa Docker da VPS virou repo próprio: [`inemaccbot-vps-docker`](https://github.com/inematds/inemaccbot-vps-docker)**
  (pedido do Nei: "um inemaccbot em projeto separado para o docker"). O bot continua um só, aqui; o pacote
  mora ao lado (`<projetos>/inemaccbot-vps-docker`) e clona este repo. `deploy/docker` e `guia/docker` ficam como
  estavam, com aviso de mudança, e não recebem mais mudanças. Guia novo: https://inematds.github.io/inemaccbot-vps-docker/guia/
- No pacote novo: refazvideo com os recursos dos outros motores (substitutos do `baixar_v1.py`/`transcrever_v1.py`
  do inemavox, explicavideos pela 7871 com `EXPLICA_TRANSCRITOR=residente`), `biblioteca-sons` na sincronização.
  Whisper local em CPU avaliado e descartado (memória da VPS).

## 0.38.15 — 07/12/2026
- Docker: avatar pelos **créditos da assinatura HeyGen** é o padrão (`HEYGEN_VIA=creditos` no compose,
  no `env.exemplo` e no `heygen-api.mjs`/`heygen-baixar-vps.mjs`); API pré-paga e Estúdio seguem como opção.
- Bot: `AVATAR_ROTA_PADRAO=creditos` liga a fase de créditos nos fluxos com avatar opcional (promoavatar)
  quando o pedido não escolhe rota; sem a variável (spark) nada muda. 2 testes novos.
- Docker: imagens pelo Codex `image_gen` (`gen-imagem-codex.py` por cima do `gen-imagem.py` do promoavatar
  e da skill `reel-edita-inema`, que usavam o inemaimg local).
- Docker: **r7ex** entra (clone, sincronização, `ia.yaml` em Codex, `npm ci`, HeyGen pelo mesmo substituto do rtex).
- Docker: timers `rtex-producao` e `r7ex-producao` (grupo `producao`, desligado por padrão); o `sincronizar.sh`
  não leva mais `producao/estado.json` nem `fila/fila.json` desses dois.
- README e guia PT/EN/ES atualizados (7 sistemas, tabela de quem passa por onde, imagens pelo Codex).

## 0.37.15 — 06/12/2026
- Docker/guia PT/EN/ES: o plano **Creator** também usa a assinatura pelo login OAuth da CLI
  do HeyGen (testado), não só Pro/Max.

## 0.37.14 — 06/12/2026
- Docker: passo a passo do login OAuth da CLI do HeyGen (créditos da assinatura) no
  `deploy/docker/README.md` e no guia `guia/docker` em PT/EN/ES: código no terminal,
  autorização no navegador, conferência com `auth status`, `HEYGEN_VIA=creditos` e cuidados
  (chave no ambiente vence o OAuth, credencial única, plano Pro/Max).

## 0.37.13 — 06/12/2026

- Três rotas de avatar no Docker: Estúdio, API pré-paga e assinatura por OAuth.
- CLI oficial na imagem e login em volume próprio. A rota de assinatura gera,
  consulta e baixa sem usar uma chave pré-paga.
- README e guia PT/EN/ES explicam avatar, voz, permissões e consultas de leitura.

## 0.36.13 — 06/12/2026

- Instalação via clone na VPS. O preparador separa caixa nova de atualização e
  permite buscar os motores públicos sem depender da máquina de origem.
- Nome, portas e pasta privada próprios por caixa. Guia e prompt PT/EN/ES
  explicam como atualizar uma caixa existente ou criar outra na mesma máquina.

## 0.35.13 — 06/12/2026

- Docker único com ativação por recurso: configuração inicial com voz, HeyGen, Groq,
  x3, horários e publicação desligados. Limites de CPU e memória definidos no `.env`.
- Modelo de voz do Kokoro opcional no build ou sob demanda com `inema-kokoro`, no volume de estado.
- Diagnóstico somente leitura, geração dos catálogos na VPS e prompt de instalação atualizado no guia PT/EN/ES.

## 0.34.13 — 04/12/2026

- README do Docker: seção "yt-pub-x3 no container" com o passo a passo para quem baixar o repo:
  liberar o painel na própria VPS (senha, redes, nome, `tailscale serve`), acessar de fora, ver e trocar
  a senha, atualizar o código, configurar um canal (YAML, cliente OAuth, pasta do login, testar, ligar,
  publicar) e autenticar o YouTube sem ambiente gráfico (copiar o endereço de retorno e colar no painel).
  Passos 8 a 12 no "O processo, do início ao fim"; `env.exemplo` com as variáveis do x3.

## 0.34.12 — 04/12/2026

- **yt-pub-x3 no container da VPS6** (Nei: "deveria ter entrado junto com os motores"): o entrypoint sobe o
  hub e o painel (8090, com senha, exposto pela Tailscale); o compose publica a 8090 em 127.0.0.1, monta
  `~/.config/yt-pub-x3` e aceita `X3`, `X3_PUBLICAR` (padrão 0 = simulação) e `X3_PAINEL_HOST`.
- `sincronizar.sh` leva o yt-pub-x3 só como código: banco, entrada, canais, `.env` e logins da spark ficam fora.
- Banco próprio e vazio, nenhum canal: o bot segue entregando como antes até o Nei escolher os canais da VPS.

## 0.33.12 — 2026-12-03

- **Voz sem GPU no container** (Nei, 03/12: "já crie estas opções dentro do contêiner"): `inema-voz`
  (`deploy/docker/voz.py`) com ElevenLabs (clone do Nei), Fish, Edge TTS e Kokoro (CPU).
- **Imagem no lugar do avatar** (Nei, 03/12: "em vez do heygen coloca uma imagem"): `HEYGEN_VIA=imagem` no
  `heygen-api.mjs` não chama o HeyGen; gera a voz pelo `inema-voz` (motor em `AVATAR_IMAGEM_VOZ`, sem cair em
  outro) por cima de uma imagem parada (`AVATAR_IMAGEM`, padrão o emblema INEMA.club) e devolve um id local.
  `heygen-baixar-vps.mjs` entra por cima dos dois `heygen-estudio-baixar.mjs`: id local sai da pasta do estado,
  o resto segue para o original. O padrão continua `HEYGEN_VIA=api`.
- **Transcrição sem GPU**: `inema-whisper-groq` sobe na 127.0.0.1:7871 com o contrato do
  `inemavox/whisper_daemon.py`, pelo Groq `whisper-large-v3-turbo` (rtex/r7ex/cardshorts usam essa porta).
  No explicavideos basta `transcriber` ≠ `whisper-local` no config.
- Compose monta `~/.claude/skills` (o `montar-reel.py` do promoavatar usa a skill `reel-edita-inema`).

## 0.32.12 — 2026-12-03

- **Avatar na VPS pela API do HeyGen** (Nei, 02/12: "só por api usando o avatar tipo III"):
  `deploy/docker/heygen-api.mjs` entra por bind-mount por cima de `explicavideos/engine/heygen-studio.mjs`
  e `rtex/heygen/heygen-studio.mjs` só dentro do container (os repos e a spark seguem no estúdio).
  Mesma linha de comando e mesma saída (`create-v4/<id>`, `RESULT:`); `HEYGEN_VIA=api|creditos`,
  engine `avatar_iii`, `HEYGEN_AVATAR_ID`/`HEYGEN_VOICE_ID` no `.env` do docker; confere o saldo antes
  e para sem cobrar quando não cobre a fala.
- README do docker: tabela "O que falta para a VPS rodar vídeos". Guia `guia/docker` (PT/EN/ES):
  seção "Transcrição e avatar sem placa de vídeo" (tabela Groq × Gemini com preços de 02/12/2026).

## 0.31.12 — 2026-12-02

- **Docker na VPS6, tudo pelo Codex** (`deploy/docker/`, pedido do Nei): container
  `inema-motores` com o bot (`MOTOR_PADRAO=codex`), os fluxos promoavatar/rtex/explicavideo,
  a skill nova `refazvideo` e os timers do eventosextremospub e do radar-viral (supercronic,
  desligados até a virada). `claude` no container é um aviso que falha; os `ia.yaml` dos motores
  viram Codex no boot (`inema-codex-ia`), sem mexer nos repos. Ver `deploy/docker/README.md`.
- **Skill `refazvideo`** (`prompts/refazvideo.md`): pedido → playbook do refazvideo; para no
  portão do HeyGen, salvo `| avatar=sim` no próprio comando.

## 0.30.12 — 2026-11-30

- **Cada job de agente grava o que RODOU, não só o que foi pedido** (Nei, 30/11/2026, item 1 do
  histórico de autonomia por motor). Migration 6 acrescenta `motor_real`, `modelo_real`,
  `esforco_real` e `cli_versao` em `jobs`. O worker preenche ao iniciar o agente: o ID passado em
  `--model` depois de resolver o nível no `~/.config/inema/modelos.env`; no codex sem `--model`, o
  `model` do `~/.codex/config.toml`; e a primeira linha do `--version` da CLI (cache de 10 min).
  Antes, `modelo` guardava só o apelido (`topo`, `sonnet`) ou nada, e uma troca no `modelos.env` ou
  uma CLI nova mudava todos os jobs seguintes sem rastro ao lado das falhas. Registro nunca derruba
  o job. Jobs `function` e antigos ficam NULL. `src/fila/worker.ts`, `runner-claude.ts`,
  `runner-codex.ts`, `store.ts`, `db/migrations.ts`; teste `src/fila/perfil-efetivo.test.ts`.

## 0.29.12 — 2026-11-20

- **Aviso de fluxo de pedido que nasceu no v3 vai para o v3** (Nei, 20/11/2026: "este tipo de erro
  não tem que aparecer no painel, tem que ir para a fonte, que é o v3"). Falha, portão, pausa, fim e
  link do fluxo cujo pedido traz a origem do v3 (`openpcbotv3`, `pedido #N`, `job #N`) saem também
  pelo bot do v3 (`wifi/scripts/avisa-v3.sh` e `envia-v3-arquivo.sh`), com o anexo. Caso real: o
  EV#187 reprovou no QA e o aviso ficou só no chat do inemaccbot e no painel.
  `src/dominio/origem-v3.ts`, `src/gateway/espelho-v3.ts`.

## 0.28.12 — 2026-11-18

- Reel entregue ao x3 pede sempre YouTube e redes. O bot não lê mais o arquivo do canal: quem decide é o painel do x3.

## 0.27.12 — 2026-11-18

- **Reel do promoavatar e do promoavatar3 entra na fila do yt-pub-x3.** Canal que existe no x3
  recebe `entrada/<canal>/<reel>/` com vídeo, `post.json` e `pronto`. A publicação de imports dos
  `yt-pub-livesN` foi pausada, então a pasta antiga deixaria o reel parado sem erro.

## 0.26.12 — 2026-11-05

- **`/rtex` vira fluxo próprio e entra o `/rtexjp`** (Nei, 05/11/2026: "no inemaccbot pode ter
  /rtex /rtexjp /r7ex"). Até aqui o `/rtex` era apelido do `/r7ex` (repo `r7ex`). Agora:
  `/r7ex` → repo `r7ex` (`RX#`, sem mudança); `/rtex` → repo `rtex` (`RT#`); `/rtexjp` → repo
  `rtexjp` (`RJ#`). Nada mudou no código do bot: só o catálogo (`config/fluxos.json`). Fases,
  prompts, `HELP.md` e a produção sem sessão (timers `rtex-producao` e `rtexjp-producao`) moram
  nos repos de domínio.

## 0.25.12 — 2026-10-23

- **Documentação dos fluxos do catálogo.** `docs/fluxos.md` (novo): comando,
  prefixo, repo, fases e portão de promoavatar3, promoavatar, musicavideo, r7ex e
  explicavideo, com exemplo de cada um. Guia PT/EN/ES ganha a seção "Fluxos no
  catálogo" com o link de cada repo, os exemplos de `/r7ex` e `/explicavideo` no
  passo 5 e a linha "Fluxos de domínio" no estado. READMEs PT/EN/ES: os clones de
  musicavideo, r7ex e explicavideos no passo 2 e os três na lista de domínios; EN e
  ES ganham os parágrafos de `/r7ex` e `/explicavideo` que só o PT tinha.

## 0.25.11 — 2026-10-22

- **`| portao`** (também `| portão`, `| com-portao`, `--portao`): o espelho do
  `| sem-portao`. Num fluxo que nasce sem portão, liga `pausa_apos` em toda fase
  que declara `portao` (menos a última, que não tem o que liberar). `| portao`
  com `| sem-portao` é recusado. O help mostra a opção quando há portão que só
  mostra. Corrigido de passagem: `| sem-portão=nao` não casava (`[oõ]` não cobre
  "ão").
- **`/explicavideo`** registrado (repo `explicavideos`, prefixo EV): assunto →
  ficha (agente) → avatar no HeyGen (script) → visual v2 (agente) → render e
  publicação no canal (script). Sem `/aprovar`; o comando vale como OK do avatar
  e da publicação. Formato (16:9, 9:16, os dois) e canal saem do texto.

## 0.24.11 — 2026-10-22

- **Portão que só MOSTRA, declarado no `flow.json`.** `portao.mostrar` agora vale em
  fase SEM `pausa_apos`: a fase manda no chat o que declarou e o fluxo segue, sem
  pedir `/aprovar` (o mesmo caminho do `| sem-portao`, sem precisar digitar a opção).
  `portao.respostas` continua exigindo `pausa_apos`. Dois testes novos em
  `integracao/fluxos.test.ts`.
- **Fluxos `/r7ex` e `/rtex`** (mesmo repo `r7ex`, prefixo `RX`): o Nei manda o tema e
  o bot faz a ficha com portões automáticos, entrega à produção do r7ex e espera a
  edição chegar na fila do canal. O comando vale como OK do avatar daquela produção.
  Definição no repo do domínio (`r7ex/flow.json`, `prompts/bot-ficha.md`, `HELP.md`).

## 0.23.11 — 2026-10-21

- **Nota e motivo no portão (LOOP-R, camada "medir").** `/aprovar` (e `/ok`, `/pronto`,
  `/aprovado`) aceita `nota=1-5` e um motivo depois do `|`:
  `/aprovar MVD#97 nota=4 | capa fraca`. `/refazer <ref> [alvo] | motivo=…` também.
  Tudo opcional: sem nada, o comando é o de sempre. Nota fora de 1–5 é recusada sem
  aprovar.
- Cada aprovação, refazer e **resposta ao portão** (`clipe: MVD#97 reprova …`) vira uma
  linha na tabela nova `avaliacoes` (migration 5), com o `definicao_hash` do fluxo — a
  versão da definição congelada, para comparar antes/depois de mudar um prompt de fase.
  Aprovação sem nota também grava ("passou no portão" é dado). Job de skill avulsa
  (`prompts/*.md`) fica fora: não passa por portão.
- A mensagem do portão ensina a dar nota (`nota=1-5 | por quê`).
- `scripts/loopr-coletor.py`: lê o banco só para leitura, agrupa falhas e avaliações e
  registra as novas no SIL Loop R do projeto (`.sil/`, fora do git). Sem token, sem API.

## 0.22.11 — 2026-10-20

- `reel.montar` entra na **fila única de GPU da máquina** (`~/projetos/wifi/scripts/gpu-fila`,
  trava `~/.cache/inemaccbot/gpu.trava.1`, espera até 120 min). A fila `render` daqui só segurava
  os jobs do bot; às 3h de 20/10 r7ex, explicavideos e cadeias rodaram juntos por fora e
  esgotaram a memória (NVRM NO_MEMORY). Mesma ideia da trava do estúdio do HeyGen. Chamada
  aninhada (já dentro da fila) passa direto, sem trava eterna.

## 0.21.11 — 2026-10-19

- `heygen.estudio` entra na fila comum do estúdio do HeyGen: `scripts/heygen-estudio.mjs`
  abre o perfil por `abrirPerfil` (`scripts/heygen-perfil.mjs`, cópia idêntica do
  explicavideos/r7ex). Um envio por vez entre promoavatar, explicavideos, r7ex, finviral
  etc.; espera até 3 h (`HEYGEN_ESPERA_MIN`); trava de pid morto é tomada. Abre também o
  Chrome mais novo instalado (o antigo caía com SIGTRAP depois que o r7ex atualizou o perfil).

## 0.20.11 — 2026-09-07

- **Dois domínios novos no catálogo, sem uma linha de código no bot:**
  `otimizevideo` (vídeo longo → corte de ~2 min, o `otv`) e `content2video`
  (URL → vídeo narrado de ~60 s em HyperFrames, com CTA). Os dois entram pela
  rota de skill `kind: function`, como o `analisevideo`: cada repo ganhou um
  `bot.sh` que imprime o caminho do MP4 na última linha e um `integracao.json`
  que o `plugar-repo.sh` aplica em qualquer máquina. Fila `cpu` para ambos —
  são 15 a 40 min de ffmpeg e Codex, e a `cpu` (concorrência 1) não segura
  nem a GPU do reel nem o navegador do HeyGen. `aguarda_artefato` liga o modo
  destacado: o trabalho sobrevive a restart e a tentativa seguinte o adota.
- Os wrappers cuidam do PATH que o systemd não herda (`~/.local/bin` para o
  `yt-dlp`, `~/.npm-global/bin` para `npx` e `codex`) — a mesma classe de
  falha que o analisevideo teve em 2026-08-24.

## 0.19.11 — 2026-08-28

- **`reel.montar`: o prazo de 360 min contava do momento errado.** O teto era
  medido contra `criado_em` — o mesmo defeito que o `heygen.estudio` corrigiu na
  0.18.11, e que o `cli.rodar` já não tinha. Os 36 reels de um C# nascem no
  mesmo segundo e a fila `render` é serial (concorrência 1, é a GPU): a espera
  na fila comia o orçamento do render, e quem estava do meio para o fim do lote
  era chamado com o prazo já vencido, morrendo em MILISSEGUNDOS sem nunca tocar
  na GPU. C#141 e C#142 em 2026-08-28: **49 reels mortos assim**, atrás de
  clipes de música de 1-2h cada. Agora o relógio é `iniciado_em` (primeira
  tentativa, gravado com COALESCE e nunca reescrito), igual às outras duas
  tarefas. O que o teto protegia continua protegido: o render pendurado vive
  dentro de uma tentativa, então o relógio dela é o dele.
- **O número MVD viaja com o pedido.** A fase `plano` do musicavideo passa a
  receber `--mvd {{ref}}`, e a produção nasce numerada. Antes o número só
  aparecia num `reindex` posterior, que ADIVINHAVA de qual fluxo a pasta veio
  casando prefixo de slug — e errava quando dois pedidos começavam igual.

## 0.18.11 — 2026-08-27

### Corrigido

- **`heygen.estudio`: o prazo de 60 min contava do momento errado.** O teto era
  medido contra `criado_em`, mas as fases `estudio` de um C# inteiro nascem no
  mesmo segundo e a fila `navegador` é serial (~1 min por alvo). Quem estava do
  meio para o fim do lote chegava ao worker já com o orçamento gasto pela
  própria espera na fila e falhava em segundos, sem nunca abrir o navegador —
  no C#126, 5 alvos passaram e 31 morreram sem tentar. Agora o relógio começa
  na PRIMEIRA tentativa (`iniciado_em`, gravado com `COALESCE` e nunca
  reescrito), que é o que a mensagem sempre prometeu medir.

## 0.18.10 — 2026-08-26

**As 36 fases de estúdio do C#110 morreram no mesmo lugar: a busca do HeyGen.**
Eles redesenharam a tela de Projetos — a barra de busca virou uma **lupa**, e o
DOM passou a ter DOIS inputs com o mesmo placeholder: o `[0]` fica invisível
para sempre e o `[1]` só aparece depois do clique. O script pegava `.first()`,
ou seja, sempre o fantasma; o `fill` esperava 45s por um elemento que nunca
ficaria visível e a fase morria com `locator.fill: Timeout`.

A sessão estava perfeitamente logada o tempo todo — a prova de sessão do script
é `count()` da busca, que não distingue "existe" de "dá para usar".

Agora: clica na lupa quando preciso e usa o primeiro input **visível**. E a
mensagem de erro carrega o ÚLTIMO PASSO anunciado pelo script quando o
Playwright estoura sozinho — `locator.fill: Timeout` não diz qual campo, e sem
isso a caçada recomeça do zero (36 fases com a mesma linha muda).

## 0.18.9 — 2026-08-25

**Skill que falha some do painel.** O `/status` listava jobs soltos `running` e
`queued`; a análise que morreu existia só no instante da mensagem de erro — dez
minutos depois não estava em lugar nenhum (`/completos` é de fluxo, não de
skill). Quem perdeu a notificação no meio do chat não tinha como saber o que
tinha quebrado.

Agora o painel mostra o que falhou nas **últimas 12h**, com o id ao lado — que é
o que `/refazer` pede — e a linha diz onde ver o motivo. Teto de TEMPO e não de
contagem: falha de ontem não é o que se está olhando agora.

## 0.17.9 — 2026-08-25

**Vídeo grande mandado no chat dizia só "não consegui baixar esse arquivo".** O
teto de 20 MB (o que a API do Telegram deixa um bot baixar) existia e era
inalcançável: o `getFile` responde **400** para arquivo grande, e o `throw` desse
400 vinha ANTES da linha que checava `file_size`. Ou seja, a mensagem boa
existia para um caso que nunca chegava nela.

Agora o tamanho é conferido no gateway, com o `file_size` que já vem no próprio
update — sem ida perdida à API — e a resposta diz o tamanho e o que fazer
(caminho no disco ou link). O 400 do `getFile` também passou a explicar o
motivo provável, como rede.

## 0.17.8 — 2026-08-23

**O log da tentativa anterior deixou de ser apagado.** `limparMarcadores` sumia
com o `.log` na hora de re-disparar — e com ele, o único registro de ONDE o
trabalho parou. O `/status` de uma fase FALHADA ficava sem número nenhum, que é
justamente onde ele mais serve: a causa diz "cota diária da Agnes" e não diz que
6 dos 42 shots ficaram prontos. Agora vira `.log.anterior` (um nível só,
sobrescrito a cada tentativa) e o progresso cai nele quando o log atual não
existe. Foi o MVD#100, hoje.

## 0.17.7 — 2026-08-23

**O `/status` de um fluxo não mostrava o progresso da fase.** O mecanismo existia
desde ontem (o domínio imprime `progresso: 23/47 shots` no log, o bot lê a última
linha e repete), e funcionava — no PAINEL. No detalhe, que é onde se vai
procurar, um ramo mais antigo tratava "até 6 alvos" listando os alvos e devolvia
a linha ANTES de olhar o progresso. Como o musicavideo é de um alvo só,
`/status MVD#98` mostrava `clipe 🔄 (todos)` durante as quatro horas do render,
com o número sendo escrito no log a cada shot.

Agora o detalhe mostra: com um alvo, o número entra na linha da fase; com 2 a 6,
o de CADA alvo (cada um tem seu render e seu log). E a linha de um alvo NOMEADO
passa a dizer de quem é — antes o ramo de um alvo omitia o nome.

Os quatro testes de progresso existiam e passavam, todos com `detalhe: false`.
Era o buraco exato entre eles.

## 0.17.6 — 2026-08-23

**O portão aprendeu a ouvir "não".** Era de mão única: `/aprovar` liberava e não
havia o contrário. Corrigir uma capa custava `/cancelar` — o fluxo inteiro, com
o plano e a música junto. `/refazer` não servia: só pega fase em `falhou`, e a
que espera no portão está em `aguardando-ok`.

A fase agora DECLARA o que se pode responder, do mesmo jeito que declara o que
mostrar:

```json
"portao": {
  "mostrar": ["{{artefato:clipe}}"],
  "respostas": {
    "reprova": "bash {{repo}}/x.sh reprova {{anterior:slug}} clipe {{resposta}}",
    "b": { "comando": "bash {{repo}}/x.sh aprova {{anterior:slug}} musica --faixa 2", "reabre": false }
  }
}
```

`clipe: MVD#97 reprova 4,17,23` roda o comando do domínio, e a fase REABRE com o
material novo — é o "refaz e me apresenta até eu aprovar". O bot continua sem
saber o que "reprovar um clipe" significa: quem sabe é o domínio, que já tinha
`reprova`, `ajusta` e `aprova --faixa N`.

`{{resposta}}` é o resto da linha, num argumento só e aspado — a mesma
filosofia do `--bruto`: quem interpreta flags é o domínio.

`reabre: false` para o que não refaz nada. Escolher entre duas faixas já geradas
é reapontar um arquivo (as duas ganham o mesmo vídeo em `montar_todas`);
reabrir ali regeraria uma música paga.

Três armadilhas fechadas com teste: o recibo velho é APAGADO na reabertura
(senão `cli.rodar` responde com ele em zero segundo e o portão reabre mostrando
exatamente o que foi reprovado); a resposta roda ANTES da fase (senão o refazer
regenera o que ainda não foi apagado); e `capa: A#25 jovens` do promoavatar
continua caindo no tratador dele — o desempate é o `flow.json`, não a sintaxe.

O portão passou a enumerar o que aceita: portão que não diz suas respostas é tão
mudo quanto o que não mostra material.

## 0.16.6 — 2026-08-22

**`{{molde}}?` no `portao.mostrar`: material que às vezes existe.** O Suno
entrega DUAS faixas e o musicavideo declarava uma só — a segunda ficava no
disco, paga no mesmo US$ 0,08, e nunca era ouvida (MVD#96). Declarar a segunda
como molde obrigatório resolveria isso e criaria outro defeito: com
`--faixa-pronta` existe UMA faixa, e o portão avisaria "não consegui resolver"
justamente no fluxo em que a pessoa trouxe a música dela. Com o `?`, molde que
não resolve segue calado; sem ele, o aviso continua — portão mudo continua sendo
defeito.

Campo PRÓPRIO (`musica_alt:`) e não uma segunda linha `musica:`: quem lê o
recibo pega a ÚLTIMA ocorrência do campo (é assim que a linha de progresso
`musica: pronto → …` não vira caminho), e repetir o nome trocaria a faixa
escolhida pela alternativa.

Vale para o que vier: fluxo já criado carrega a definição CONGELADA, então o
MVD#96 não passa a entregar a faixa-2 — o recibo dele já está escrito.

## 0.15.6 — 2026-08-22

**A tentativa 2 de uma fase destacada nascia vencida.** O guard do `cli.rodar`
media `agora - criado_em` contra `espera.timeout` — o mesmo número que a
vigília da tentativa 1 já tinha gasto INTEIRO. Toda tentativa 2 falhava em
segundos sem disparar nada, e o `max_tentativas: 2` era decoração em qualquer
skill com `aguarda_artefato`. Agora o prazo é o ORÇAMENTO do job
(`espera.timeout × max_tentativas`), contado do primeiro início e não do
enfileiramento — fila cheia não consome mais o prazo de trabalho.

**E o `cli.rodar` não gravava `.pid`.** O `reel.montar` grava desde sempre; esta
rota não, então `processoVivo` devolvia sempre `null` e a decisão caía no log
parado da 0.14.6. O `analisevideo` ficou mais de 20 min sem escrever no
`.log` durante a análise, foi declarado morto — e terminou BEM 50 min depois, com o job já
`failed` e a análise no disco sem entrega (jobs 5121/5122, 2026-08-22). Com o
`.pid`, o veredito volta a ser o processo; e sem ele o teto maior acima
re-dispararia comando caro por cima de um vivo.

Também: recibo que chega ATRASADO vence o prazo vencido — trabalho feito e pago
não se joga fora.

Fica de fora, de propósito: recibo órfão de job já `failed` continua sem
entrega automática (o 5121 foi entregue à mão), e a fase `texto/transcrever` do
job 5120 tem causa própria, não mexida aqui.

## 0.14.6 — 2026-08-22

**Adotar trabalho destacado agora exige prova de vida.** Sem `.pid`,
`processoVivo` devolve `null` — e "não sei" estava valendo como "espere". Um
`.log` de ontem bastava para a tentativa seguinte adotar um processo morto e
ficar 180 min olhando um arquivo que ninguém escrevia, com a fila `render`
(1 por vez) parada atrás. Foi o que matou MVD#90 e MVD#91, duas vezes cada.

Agora o `.log` é a segunda prova: o domínio escreve nele a cada shot, então
20 min sem escrita conta como parado. `.pid` vivo continua mandando mais que o
relógio — declarar morto quem está só lento custaria a geração já paga.

## 0.13.6 — 2026-08-22

**O dreno do `/dados` agora chega em produção.** A 0.12.5 criou o `aposResponder`
e a 0.13.5 destravou o portão, mas o adaptador real do Telegram não repassava o
dreno ao `criarBot` — o comando seguia mudo. O teste passava porque o transporte
falso chamava o hook direto, ou seja, testava o lado errado da fronteira. O
campo virou OBRIGATÓRIO em `criarBot` (o compilador cobra quem monta o bot) e o
teste novo bate no handler de verdade, provando que o dreno sai DEPOIS da
resposta.

## 0.13.5 — 2026-08-22

**O portão do musicavideo abria mudo — e ninguém sabia.** A entrega do que o
`portao.mostrar` declara iterava sobre os ALVOS do fluxo. Um fluxo cujas fases
são todas de escopo `fluxo` (o musicavideo inteiro) não tem alvo nenhum: a
lista vinha vazia, o laço não rodava, e o plano, a música e a capa nunca
chegavam ao chat — sem nem o aviso de que algo faltou. Agora, lista vazia
entrega uma vez, com alvo vazio. O promoavatar não muda: lá a fase de texto é
de escopo fluxo mas usa `{{alvo}}` para achar o roteiro de cada público.

**O campo do recibo vale pela ÚLTIMA ocorrência.** O domínio narra enquanto
trabalha e imprime o bloco `campo: valor` no fim. O musicavideo escreve
`musica: pronto → faixa-1.mp3 (US$ 0.08)` no meio e o caminho real no fim —
pegar a primeira ocorrência entregava a frase de progresso como se fosse
arquivo. Vale para `{{artefato:campo}}` e `{{anterior:campo}}`.

## 0.12.5 — 2026-08-22

A capa virou arte, e a entrega ao canal virou pacote.

**Arte da capa (musicavideo).** A imagem do gerador passou a ser o FUNDO: o
título é composto por cima por função, e cada template de capa declara a sua
tipografia. A crua fica guardada, então recompor não custa nada.

**Entrega ao canal.** O `canal` declarado nos alvos do `flow.json` deixou de ser
decorativo. Quando uma fase de escopo `fluxo` escreve `publicacao: <pasta>` no
recibo, o fim do fluxo leva essa pasta para `imports/<lote>/` do projeto do
canal — um lote próprio, IRMÃO do `videos` que o reel usa, nunca dentro dele.
O pacote leva vídeo, título, descrição e capa 16:9 com `manifest.json`: o
destino não precisa refazer nada disso. O caminho do reel segue como estava —
arquivo solto, nome = título.

Falhar a entrega não derruba o fim do fluxo: o pacote continua no disco e o
caminho vai na mensagem.

**`/dados` voltou a entregar.** O dreno dos avisos de fluxo estava pendurado só
na notificação de JOB: com a fila vazia, `/dados` anunciava a reentrega e o
material ficava no buffer até o próximo job — que podia ser nunca. Agora o
gateway drena depois de responder a qualquer comando.

## 0.11.4 — 2026-08-21

O dia em que o agente saiu das fases onde ele não pensava — e o contrato entre
bot e domínio passou a ser declarado em vez de narrado. Tudo nasceu da primeira
execução real do musicavideo (MVD#87 a #91), que falhou seis vezes seguidas, uma
por silêncio do contrato.

### Adicionado

- **`cli.rodar`** — a fase declara `comando` no `flow.json` e o BOT executa, sem
  agente lendo prompt para digitar bash. Validado na CARGA (exige `{{repo}}`,
  recusa `kind: agent`, vocabulário de marcadores fechado); texto do chat entra
  sempre ASPADO; o recibo é nomeado pelo bot. Com `espera`, dispara destacado e
  vigia — o mesmo contrato de marcadores do `reel.montar`, então `render.ts`
  serve aos dois. O musicavideo foi portado: 4 fases de agente viraram 4
  comandos, e 23 KB de prompt foram apagados.
- **Skill sem agente** — `comando` + `kind: function` no `config/skills.json`
  (`sem_agente: true` no manifesto, e a `invocacao` que já existia vira o
  comando). O `analisevideo` pagava um modelo para montar uma linha de bash; o
  modelo destacava o processo (proibido no prompt), o job morria sem contrato e
  a análise ia junto. O que volta ao chat é o ARTEFATO que o domínio imprimiu,
  conferido contra `artefato_exts` e contra o disco.
- **`portao.mostrar`** — o DOMÍNIO declara o que o portão manda no chat, com
  `{{artefato:campo}}` lendo o recibo da fase. Texto vai inline, áudio e imagem
  vão como ARQUIVO, vídeo vai como LINK publicado (mp4 de música passa dos 50 MB
  do Telegram). Antes o portão só sabia a convenção do promoavatar, e abria mudo
  para qualquer outro domínio.
- **`/<fluxo> status`** — a palavra que todo mundo digita deixou de criar um
  fluxo com o assunto "status".
- **O plug IMPORTA do domínio** — repo com `flow.json` próprio é a FONTE, e o
  manifesto se atualiza a partir dele (`IMPORTAR`), inclusive nas remoções
  (`DESCARTAR`). Antes a definição chutada por um modelo competia de igual para
  igual com a que o domínio versiona.
- **O plug confere mais** — `validar-repo` roda o validador REAL contra o
  `flow.json` do repo (ninguém rodava, nos caminhos em que o repo é a fonte),
  `conferir-comandos` verifica que o script declarado existe, e `conferir-fontes`
  tirou o `requer.fontes` do limbo de campo validado e ignorado.

### Corrigido

- **Recibo que anuncia erro não é sucesso**, mesmo com o `RESULT:` correto: o
  guarda do A#17 só cobria o resgate pelo arquivo. Um `erro:` no recibo abria o
  portão e mandava a fase seguinte rodar sobre trabalho que não existia.
- **`| legenda=nao` voltou a fazer algo** — era aceito e morria: só substituía
  `{legenda}` num campo `entrega` que nenhum domínio tem desde que o reel virou
  função. Agora viaja na definição congelada e vira `--sem-legenda`.
- **`| sem-portao` deixou de ser mudo** — tirava a pausa e levava junto tudo o
  que a fase mandaria no chat.
- **"código null"** era o serviço matando o comando: agora a falha nomeia o
  sinal e as causas, em vez de culpar o domínio.
- **O `/comando` ecoado** (copiar e colar a mensagem anterior) virava a primeira
  palavra do assunto.
- **Valores lidos de recibo são saneados** (uma linha, sem controles, teto de
  500 chars) — buraco aberto pelo próprio `{{artefato:campo}}`.
- **`ID_FASE` tinha duas implementações divergentes** entre manifesto e flow;
  agora é uma. Era o "segunda implementação divergiria no primeiro campo novo"
  que o comentário do `conferirDefinicao` previa.
- **`analisevideo.json` apontava `repo.pasta: "repo"`**, pasta que não existe.

## 0.10.4 — 2026-08-20

### Adicionado

- **`docs/integrar-um-repo.md`** — o **porquê** da integração por manifesto,
  que faltava: o bot conhece a FICHA do repo e não o código dele; o par de
  scripts (a metade CARA, com modelo, uma vez por repo; a BARATA,
  determinística, em toda máquina); o que o `plugar` confere antes de escrever e
  por qual defeito cada passo existe; entrada (`{{input}}`, `{{repo}}`, os três
  nomes que se confundem), contrato de saída (`RESULT:`/`ERRO:`, artefato como
  verdade), skill vs. fluxo, portões, e a tabela de modos de falha já vividos.
  Ligado no README em dois pontos: o bloco de roteamento do topo e o índice.

## 0.9.4 — 2026-08-20

### Adicionado

- **"o modelo falhou" agora diz POR QUÊ.** A CLI do claude escreve
  "não autenticado", "sem crédito" e rate limit no **stdout**, que os
  geradores desviam para o arquivo de resposta — mostrar só o stderr produzia
  um `✗ o modelo falhou` sem uma linha de motivo, tendo o motivo no disco.
  Os quatro pontos de chamada (`gerar-manifesto` e `gerar-manifesto-fluxo`,
  manifesto e prompt/fases) passam a imprimir código de saída, stderr E
  stdout, o comando para conferir a CLI sozinha, e o lembrete de que esta
  metade do par precisa de modelo — na VPS roda-se só o `plugar-*`.

## 0.8.4 — 2026-08-20

### Corrigido

- **`gerar-manifesto-fluxo.sh` por URL nascia com `repo.pasta: "repo"`** — o
  mesmo `basename` da pasta temporária do clone que a 0.8.1 consertou no
  `gerar-manifesto.sh` e que passou batido no irmão. O nome agora sai da URL.
  A falha não aparecia na geração (a tela de revisão só mostrava `pasta repo`):
  aparecia no `plugar-fluxo`, procurando o clone em `~/projetos/repo`.

## 0.8.3 — 2026-08-20

### Corrigido

- **Comentário no fim da linha do `.env` entrava no `PROJETOS_DIR` dos
  scripts.** O boot já sabia disso (`lerEnv` corta ` # ...` fora de aspas), mas
  o `sed` do `plugar-repo`/`plugar-fluxo` não — e com
  `PROJETOS_DIR=/root/projetos   # default: ...` no `.env` da VPS o script
  procurava o clone e o cofre em `/root/projetos          # default: $HOME/...`.
  O erro que aparecia era "faltando (ou vazia) no cofre …: GOOGLE_API_KEY",
  culpando a chave em vez do caminho. Agora as duas leituras fazem a mesma
  limpeza (aspas, comentário só depois de espaço, espaço à direita).

## 0.8.2 — 2026-08-20

### Corrigido

- **`dist/` VELHO contava como presente nos scripts de plugar/gerar.** Eles
  compilavam só quando o `dist/` faltava; um `git pull` na VPS traz `src/` novo
  e deixa o `dist/` para trás, e o helper morria com
  `SyntaxError: ... does not provide an export named 'inserirEntradaFluxo'` no
  meio do passo 1 — ilegível para quem só queria plugar um repo. Agora vale a
  mesma regra do `start.sh`: qualquer `.ts` mais novo que `dist/index.js`
  dispara o build. Vale nos quatro (`plugar-repo`, `plugar-fluxo`,
  `gerar-manifesto`, `gerar-manifesto-fluxo`).

## 0.8.1 — 2026-08-20

### Adicionado

- **O `{{repo}}` do prompt passou a ser RESOLVIDO de verdade.** O
  `gerar-manifesto` sempre mandou o prompt citar `{{repo}}/script.sh` em vez de
  um caminho de máquina — é o que faz o prompt viajar para a VPS — e o próprio
  gerador dizia ao modelo que "o `{{repo}}` já vem resolvido pelo bot". Não
  vinha: a montagem do prompt só conhecia `input`, `saida` e os campos
  declarados, e `renderizarPrompt` derruba o job em placeholder sem valor.
  Ou seja, TODA skill plugada por manifesto morreria no primeiro job real,
  depois de a instalação inteira ter dito "plugado". Agora a entrada de
  `config/skills.json` carrega `repo` (NOME da pasta do clone, nunca caminho
  absoluto) e a execução o resolve contra o `PROJETOS_DIR` do boot — o mesmo
  contrato dos fluxos. Pego pela suíte que o `plugar-repo` roda no fim, ao
  plugar o `analisevideo`.
- **`stop.sh`** na raiz, gêmeo do `start.sh`: para o serviço e mata um
  `node dist/index.js` solto (um `start.sh` esquecido continua disputando o
  `getUpdates` com a próxima subida). Recusa parar quando há job em voo —
  restart mata render em andamento —, e `--forcar` passa por cima.
- Skill `analisevideo` plugada: análise visual/cinematográfica de vídeo com
  Gemini, fila `io`.

## 0.7.1 — 2026-08-20

### Adicionado

- **A definição do manifesto passa pelo validador REAL do `flow.json`.** O
  `plugar-ajuda validar-fluxo` materializa a definição num diretório
  TEMPORÁRIO e chama `carregarFlow` ali. Sem isso, um campo que o esquema do
  manifesto não exige atravessava a geração inteira e só era recusado no
  PRIMEIRO COMANDO do fluxo — depois de já estar escrito no repo de domínio.
  Foi o caso do `versao_def`: obrigatório no `flow.json`, ausente do prompt do
  gerador, invisível para o esquema do manifesto. Validar num temporário porque
  validar não pode escrever no repo dos outros.
- `docs/plugar-fluxo.md` ganhou **roteiro do teste na VPS**, limites conhecidos,
  estado da verificação e tabela sintoma → conserto.

### Corrigido

- **`PROJETOS_DIR` era ignorado pelos scripts.** `plugar-fluxo` e `plugar-repo`
  assumiam a pasta-pai do clone; o bot lê a variável (ambiente, senão `.env`,
  senão a pasta-pai). Na VPS o `.env.example` traz `PROJETOS_DIR=/root/projetos`,
  então os dois validariam contra árvores diferentes: "plugou" no script,
  `diretório não existe` no boot. Agora os scripts seguem a MESMA ordem do bot.
- **Rodar `--sim` duas vezes destruía o backup**, nos dois scripts: a segunda
  rodada salvava um arquivo que já continha a entrada, e `--desfazer`
  "restaurava" exatamente o que se queria desfazer. O backup passa a ser criado
  só quando ainda não existe (é o estado de ANTES do primeiro plug), e o
  `--desfazer` o consome.
- O prompt do gerador agora pede `versao_def` e aceita prefixo de 1 a 3 letras
  (o validador sempre aceitou; o prompt pedia uma).

## 0.6.1 — 2026-08-20

### Corrigido

- **O rascunho do manifesto sobrevive à falha de validação.** Os dois geradores
  diziam "edite à mão: `$TMP/manifesto.json`" num script cujo `trap` acabara de
  apagar o `$TMP` — instrução impossível de seguir, jogando fora as chamadas de
  modelo já pagas. Agora o rascunho é copiado para
  `config/integracoes/<nome>.json.rascunho` ANTES de validar, e removido no
  sucesso. Achado rodando o gerador de fluxo pela primeira vez de verdade.
- **Manifesto de fluxo inválido vai para a REVISÃO, não para a morte.** O
  gerador morria e descartava o desenho inteiro por causa de um campo — na
  primeira rodada real, o modelo escreveu a marca de confiança como
  `flow.alvos` em vez de `definicao.flow.alvos` e as quatro chamadas foram para
  o lixo. Agora o erro cai na tela de revisão, que já sabe editar e revalidar; e
  `[enter]` recusa aceitar enquanto estiver inválido, porque aceitar só adiaria
  a mesma falha para o `plugar-fluxo`, numa máquina que talvez não tenha modelo.
- **`plugar-fluxo.sh` apontava um comando inexistente** (`gerar-manifesto.sh
  --fluxo`) na mensagem que aparece justamente para quem não tem manifesto. O
  script irmão chama-se `gerar-manifesto-fluxo.sh`.
- O prompt do gerador agora exige o caminho COMPLETO na marca de confiança.

## 0.6.0 — 2026-08-20

### Adicionado

- **Rota de FLUXO no manifesto**, com o par próprio: `gerar-manifesto-fluxo.sh`
  (uma vez, com modelo) + `plugar-fluxo.sh` (determinístico, em qualquer
  máquina). Antes o validador recusava `"rota": "fluxo"` apontando o caminho
  manual. Doc: [`docs/plugar-fluxo.md`](docs/plugar-fluxo.md).
- **O manifesto de fluxo CARREGA a definição** (`definicao.flow`,
  `definicao.prompts`, `definicao.help`) e o `plugar-fluxo` a materializa no repo
  de domínio. Sem isso o manifesto só serviria para repos que JÁ são domínio — e
  o caso que importa é o contrário. Repo que já tem `flow.json`: o manifesto sai
  só como registro.
- **`planoMaterializacao`** (`dominio/plugar.ts`) — decide o que escrever no repo
  alheio. **O repo é o dono da definição**: arquivo divergente é CONFLITO e para
  a instalação, nunca sobrescrita; conteúdo idêntico (mesmo com `\n` a mais) não
  é conflito, para que re-plugar seja operação que não faz nada.
- **`inserirEntradaFluxo`** — insere em `config/fluxos.json` validando com o
  validador do BOOT. Ele vai ao disco, e é por isso que a ordem
  materializar → registrar não é negociável: entrada apontando para repo sem
  `flow.json` derruba o serviço.
- **`plugar-ajuda.mjs`**: `validar-fluxo`, `materializar`, `entrada-fluxo`.

### Mudado

- **`Manifesto` virou união** (`ManifestoSkill | ManifestoFluxo`), com `repo`,
  `requer` e `gerado` extraídos em validadores compartilhados — duplicá-los seria
  garantir que divergissem no primeiro campo novo, e o campo novo aqui costuma
  ser uma regra de segurança.

### Notas

- **`HELP.md` curto é pior que nenhum**, e o validador agora recusa
  `definicao.help` com menos de 60 caracteres. Quando o arquivo existe,
  `ajudaDoFluxo` o usa NO LUGAR da ajuda derivada do `flow.json` (que lista
  fases, escopo e portões): um esqueleto troca a boa pela ruim e reprova a regra
  "todo domínio do catálogo é documentado". Descoberto rodando o par de ponta a
  ponta — o passo 7 do `plugar-fluxo` pegou.
- O `--desfazer` restaura `config/fluxos.json` e **não** remove o que foi
  materializado no repo de domínio: seria a única operação irreversível do
  script, num repo que não é nosso.
- O gerador extrai o catálogo de tarefas DO CÓDIGO (`TAREFAS_DE_FASE` +
  `config/skills.json`). `alvos` (canal e gatilho) sai sempre marcado como chute:
  é conhecimento de negócio e não está em código-fonte nenhum.

## 0.5.0 — 2026-08-20

### Adicionado

- **Motores `codex` e `opencode` como alternativa ao `claude`.** O worker já
  escolhia o motor pelo NOME (`RUNNERS[perfil.motor]`) e `RUNNERS` já era
  dicionário aberto — faltava quem atendesse por outro nome. Ligar não muda nada
  no caminho de quem pede `claude`: liga-se por job (`| motor=codex`), por skill
  (`config/skills.json`) ou pelo `.env` (`MOTOR_PADRAO`).
  Os dois runners herdam do `ClaudeRunner` toda a maquinaria de processo (process
  group próprio, timeout de parede, teto de 4 MB, matar a ÁRVORE no
  cancelamento); o que cada um define é a função PURA que traduz o perfil em
  flags. Docs: [`docs/motor-codex.md`](docs/motor-codex.md) e
  [`docs/motor-opencode.md`](docs/motor-opencode.md).
- **`CODEX_BIN` / `OPENCODE_BIN`** — binário por CAMINHO, não pelo PATH, pelo
  mesmo motivo do `CLAUDE_BIN` (PATH do systemd é mínimo; C#77/C#78).
  Ausente **não** derruba o boot: motor alternativo é opcional por desenho, o
  serviço avisa no log e só falha quem pedir por ele. A exceção é `MOTOR_PADRAO`
  apontando para binário inexistente — aí é erro de boot, com o caminho na
  mensagem.
- **`CODEX_MODELOS` / `OPENCODE_MODELOS`** — tradução alias → id do motor, no
  runner. Vazio por padrão: chutar um id para cada alias faria todo job quebrar
  no dia em que o fornecedor renomeasse um modelo. Sem mapa, vale o modelo
  configurado na própria CLI. `MODELOS_RANK` do domínio não muda — o alias
  continua sendo o vocabulário do bot.

### Notas

- O `codex` foi verificado com `codex exec` real: o contrato `RESULT:` é extraído
  mesmo com o ruído do CLI — num run real ele **não** foi a última linha do
  stdout, e `ultimaLinhaCasando` fica com a última linha que CASA.
- O `opencode` **não** foi verificado contra a CLI real (não instalada na
  máquina). O doc traz o roteiro de verificação e a tabela sintoma → conserto.
- As skills que começam com "Use a skill X" (`explicativo`, `curso`, `demo`,
  `reel`, `reelinematds`, `reelpromo`) são conceito de Claude Code e **falham em
  silêncio** em qualquer outro motor: elas improvisam em vez de dizer que não
  acharam a skill. Mantenha `"perfil": { "motor": "claude" }` nelas antes de
  mexer no `MOTOR_PADRAO`.

## 0.4.0 — 2026-08-14

### Mudado

- **Painel de fluxos: só número.** As linhas com os nomes dos alvos `rodando` e
  `esperando você` saíram do painel e ficaram só no detalhe (`/status C#67`).
  Com 36 alvos elas empurravam o fluxo seguinte para fora da tela — o painel
  passou de 13 para 8 linhas por fluxo.
  As contagens ganharam dois algarismos (`01/36`, `07/36`) para os números
  começarem na mesma coluna, e a palavra de cada estado virou uma legenda única
  no rodapé. `pendente` ganhou ícone próprio no painel (⏳): o dele era `·`, o
  mesmo separador da linha, e sem a palavra ao lado `29 ·` não significava nada.
- **Ajuda de domínio em duas camadas.** `/<fluxo> help` responde o cartão mais o
  menu de seções; `/<fluxo> help <seção>` responde só ela. As seções são os
  `## ` do próprio `HELP.md` — casam sem acento e por prefixo. `HELP.md` sem
  `## ` nenhum volta inteiro, como antes (é o caso do promoavatar).
  Vale para `/ajuda <fluxo> <seção>` também.

## 0.3.0 — 2026-08-14

### Adicionado

- **Clipe de encerramento por variante.** O domínio declara
  `cta: {padrao: …, viral: …}` no `flow.json`; o bot resolve pela variante do
  fluxo e passa `--cta` ao `montar-reel.py`. Sem `cta` declarado nada é
  passado, e vale o default do motor — comportamento inalterado para quem não
  declara.
  Motivo: o clipe padrão é um CTA ("saiba mais em inema.club") e a variante
  viral se organiza inteira em torno de UM pedido de engajamento; um segundo
  pedido três segundos depois compete com ele. O clipe do viral é só a marca.
- **A variante escolhida fica gravada na definição congelada** (`variante`),
  e não em `opcoes` — `opcoes` é o mapa que filtra fase opcional por nome, e
  variante não é fase. É de lá que a fase de reel lê o clipe, horas depois da
  criação, sem reler o disco do domínio.

## 0.2.0 — 2026-08-13

### Adicionado

- **Flag `| prompt=<variante>` nos fluxos.** Troca o prompt de uma fase por
  outro, escrito com estratégia diferente, escolhido na criação do fluxo.
  Quem declara quais existem é o DOMÍNIO, em `variantes: {nome: caminho}` na
  fase do `flow.json` — o bot não conhece nome de arquivo por convenção. Disso
  decorre: o `/help` derivado lista as variantes sozinho, um domínio que não
  declara nenhuma recusa a flag explicando isso, e renomear uma variante é uma
  linha no domínio.
  A troca roda ANTES de `hashDefinicao` e `congelar`, então o `prompt_texto`
  congelado e o hash do fluxo já são os da variante. (`aplicarVariante` em
  `src/dominio/flow.ts`.)
- **Versão no log de boot** — `serviço no ar v0.2.0 (filas: …)`.

### Corrigido

- A linha de ajuda das variantes separa os nomes por `" ou "`, não por `"|"`:
  o `|` é o separador de CAMPOS do comando, e quem copiasse
  `prompt=promocao|viral` do help mandaria um campo inexistente.
- A mensagem de "campo desconhecido" listava as flags aceitas sem `estudio`.
