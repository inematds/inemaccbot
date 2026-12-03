# Canal — docker-vps-codex (só acrescentar; nunca reescrever)

Conhecimento do projeto que a compactação perde: fatos descobertos, aprendizados, glossário, armadilhas, onde estão as coisas.
Não é estado da tarefa (isso vai em state/plan/progress). Preencha cedo — o hook avisa na faixa 1 (~50% do contexto).

Formato: `- AAAA-MM-DD HH:MM · fato|aprendizado|glossário|armadilha · texto`


## 02/12/2026 — fatos e armadilhas (sessão de montagem)
- Repo inemaccbot é PÚBLICO: IP/chave da VPS só em deploy/docker/vps.local (ignorado) e wifi/VPS.md. O commit 3d776f4 (já no origin) ainda tem o IP no histórico.
- codex -s read-only no container: bwrap sem userns (apparmor_restrict_unprivileged_userns=1 no host; seccomp/apparmor unconfined não resolveu; legacy landlock também exige bwrap). Etapas texto/visão não precisam de ferramenta → funcionam sem tools. danger-full-access OK.
- Chromium headed: ~/.config nascia root (volumes de subpastas) → crashpad → SIGTRAP. Corrigido na imagem.
- Perfil HeyGen copiado da spark (04/11): SIGTRAP também no host da VPS; Local State+Default+Profile 1 juntos quebram, cada um sozinho abre. Precisa login novo do Nei.
- heygen-perfil.mjs chromeMaisNovo procura chrome-linux / chrome-linux-arm64, não chrome-linux64 (x86 novo) → HEYGEN_CHROME no compose.
- explicavideos/bot/{avatar,entrega}.sh e finviral/auto/rodar.sh usam systemd-run → substituto em /usr/local/bin/systemd-run.
- Vídeo final vai como LINK (PUBLICO_URLS); http.server 8202 no container, 127.0.0.1 no host, tailscale serve --tcp 8202.

## 02/12 21:15 — publicação (guia/portal/VIBE/vídeo)
- Guia: guia/docker/{,en/,es/}index.html montado de pedaços no scratchpad (head.pt + css + body.pt + js); EN/ES via inema-traduz. Placeholder de vídeo = marca VIDEO + bloco PREVIA-VIDEO (a fase 2 troca os dois).
- Armadilha: CSS acrescentado depois do `</style>` aparece como texto (2ª rodada do revisor). Inserir antes.
- Codex conta padrão bateu limite às 21h (volta 23:00); banners/capa saíram com CODEX_HOME=~/.codex-2. Atenção: o container da VPS usa a conta inematds — limite de uso também trava a caixa.
- Vídeo: explicavideos/textos/fabrica-numa-caixa (FATOS, roda.sh, avatar-fila.sh = bot/avatar.sh atual + trava local) e fabrica-numa-caixa-lives3 (pedido.txt, regras.md, CONTINUAR.md). Pasta textos/ é ignorada no git do explicavideos.
