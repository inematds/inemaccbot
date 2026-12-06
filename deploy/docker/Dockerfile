# inema-motores — inemaccbot + motores de vídeo num container só, tudo pelo Codex.
#
# O código NÃO entra na imagem. Os repos do host são montados em
# /home/nmaldaner/projetos, o caminho esperado pelos motores. A imagem só
# traz as ferramentas: Node 22, Python, ffmpeg, Xvfb, Chromium do Playwright,
# Codex CLI e o supercronic (os timers). Claude Code NÃO existe aqui: o
# `claude` do PATH é um aviso que falha (claude-desativado).
# Debian 13: coreutils 9.7 (os scripts usam `cp --update=none`, que o 9.1 do Debian 12 recusa).
FROM node:22-trixie

ARG UID=1001
ARG GID=1001
ARG CODEX_VERSAO=0.172.0
ARG PLAYWRIGHT_VERSAO=1.57.0
ARG SUPERCRONIC_VERSAO=v0.2.33

ENV DEBIAN_FRONTEND=noninteractive \
    TZ=America/Sao_Paulo \
    LANG=C.UTF-8 \
    LC_ALL=C.UTF-8

RUN apt-get update && apt-get install -y --no-install-recommends \
      python3 python3-pip python3-venv python3-yaml python3-pil python3-numpy \
      python3-requests python3-bs4 python3-lxml python3-cryptography \
      ffmpeg xvfb xauth fonts-dejavu fonts-liberation fonts-noto-color-emoji \
      git curl jq rsync sqlite3 tzdata ca-certificates procps util-linux file unzip \
    && ln -sf /usr/share/zoneinfo/America/Sao_Paulo /etc/localtime \
    && rm -rf /var/lib/apt/lists/*

# yt-dlp como módulo do Python do sistema (os motores chamam `python3 -m yt_dlp` e `yt-dlp`).
RUN pip3 install --no-cache-dir --break-system-packages yt-dlp

# Motores de voz na mesma imagem. O modelo do Kokoro pode vir na imagem ou ser baixado depois.
RUN pip3 install --no-cache-dir --break-system-packages edge-tts kokoro-onnx soundfile

# Codex CLI (assinatura ChatGPT; o login vem do ~/.codex montado).
RUN npm install -g @openai/codex@${CODEX_VERSAO} && codex --version

# supercronic: cron de container (lê crontab, loga no stdout, respeita TZ).
RUN arch=$(dpkg --print-architecture) \
    && curl -fsSL -o /usr/local/bin/supercronic \
       "https://github.com/aptible/supercronic/releases/download/${SUPERCRONIC_VERSAO}/supercronic-linux-${arch}" \
    && chmod +x /usr/local/bin/supercronic

# Usa o UID/GID escolhido para que o dono dos repos no host possa editar os arquivos.
# A imagem oficial do Node já reserva o UID 1000 para o usuário node.
RUN test "$UID" -gt 0 && test "$GID" -gt 0 \
    && if [ "$(id -u node)" = "$UID" ]; then userdel node; fi \
    && if ! getent group "$GID" >/dev/null; then groupadd -g "$GID" nmaldaner; fi \
    && useradd -m -u "$UID" -g "$GID" -s /bin/bash nmaldaner

# Dependências de sistema do Chromium (como root) e o navegador (como o usuário,
# em ~/.cache/ms-playwright, que é onde o heygen-perfil.mjs procura).
RUN npx -y playwright@${PLAYWRIGHT_VERSAO} install-deps chromium \
    && npx -y playwright@1.64.0 install-deps chromium && rm -rf /var/lib/apt/lists/*
USER nmaldaner
RUN npx -y playwright@${PLAYWRIGHT_VERSAO} install chromium \
    && npx -y playwright@1.64.0 install chromium \
    # ~/.config TEM de nascer do usuário: os volumes montam ~/.config/inema e
    # ~/.config/yt-pubx, e sem a pasta na imagem o Docker a cria como root. Aí o
    # Chromium com janela (estúdio HeyGen) não grava ~/.config/chromium e morre
    # com SIGTRAP no crashpad (02/12/2026). O headless não sente.
    && mkdir -p ~/.npm-global/bin ~/.local/bin ~/.local/state ~/.cache ~/.config ~/.config/yt-pub-x3 \
    && ln -s /usr/local/bin/codex ~/.npm-global/bin/codex \
    && ln -s /usr/local/bin/claude ~/.local/bin/claude \
    && ln -s /usr/local/bin/claude ~/.npm-global/bin/claude
USER root

COPY claude-desativado /usr/local/bin/claude
COPY systemd-run.sh /usr/local/bin/systemd-run
COPY entrypoint.sh /usr/local/bin/inema-entrypoint
COPY timer.sh /usr/local/bin/inema-timer
COPY codex-ia.py /usr/local/bin/inema-codex-ia
COPY crontab /etc/inema-motores/crontab
COPY voz.py /usr/local/bin/inema-voz
COPY instalar-kokoro.sh /usr/local/bin/inema-kokoro
COPY whisper-groq.py /usr/local/bin/inema-whisper-groq
RUN chmod +x /usr/local/bin/claude /usr/local/bin/systemd-run /usr/local/bin/inema-entrypoint /usr/local/bin/inema-timer /usr/local/bin/inema-codex-ia /usr/local/bin/inema-voz /usr/local/bin/inema-kokoro /usr/local/bin/inema-whisper-groq
ARG KOKORO_PREINSTALADO=0
RUN if [ "$KOKORO_PREINSTALADO" = 1 ]; then KOKORO_DIR=/opt/kokoro inema-kokoro; fi

USER nmaldaner
ENV HOME=/home/nmaldaner \
    PATH=/home/nmaldaner/.local/bin:/home/nmaldaner/.npm-global/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin \
    DISPLAY=:99
WORKDIR /home/nmaldaner/projetos/inemaccbot
ENTRYPOINT ["/usr/local/bin/inema-entrypoint"]
