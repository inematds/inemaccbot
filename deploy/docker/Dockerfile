# inema-motores — inemaccbot + motores de vídeo num container só, tudo pelo Codex.
#
# O código NÃO entra na imagem: os repos moram no host (/home/nmaldaner/projetos)
# e entram por bind mount no MESMO caminho, porque os ia.yaml, .env e links
# simbólicos dos repos usam caminhos absolutos de /home/nmaldaner. A imagem só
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

# Voz sem GPU (Nei, 03/12/2026): Edge TTS (serviço da Microsoft) e Kokoro local em CPU
# (kokoro-onnx, modelo de 82M parâmetros, ~340 MB em /opt/kokoro). ElevenLabs e Fish são API
# (urllib, sem pacote). Tudo pelo comando `inema-voz` (voz.py).
ARG KOKORO_URL=https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0
RUN pip3 install --no-cache-dir --break-system-packages edge-tts kokoro-onnx soundfile \
    && mkdir -p /opt/kokoro \
    && curl -fsSL -o /opt/kokoro/kokoro-v1.0.onnx "${KOKORO_URL}/kokoro-v1.0.onnx" \
    && curl -fsSL -o /opt/kokoro/voices-v1.0.bin "${KOKORO_URL}/voices-v1.0.bin" \
    && chmod -R a+rX /opt/kokoro

# Codex CLI (assinatura ChatGPT; o login vem do ~/.codex montado).
RUN npm install -g @openai/codex@${CODEX_VERSAO} && codex --version

# supercronic: cron de container (lê crontab, loga no stdout, respeita TZ).
RUN arch=$(dpkg --print-architecture) \
    && curl -fsSL -o /usr/local/bin/supercronic \
       "https://github.com/aptible/supercronic/releases/download/${SUPERCRONIC_VERSAO}/supercronic-linux-${arch}" \
    && chmod +x /usr/local/bin/supercronic

# Usuário com o MESMO uid/gid do nmaldaner da VPS6: os arquivos criados no bind
# mount ficam dele, e o host continua podendo mexer nos repos.
RUN groupadd -g ${GID} nmaldaner && useradd -m -u ${UID} -g ${GID} -s /bin/bash nmaldaner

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
COPY whisper-groq.py /usr/local/bin/inema-whisper-groq
RUN chmod +x /usr/local/bin/claude /usr/local/bin/systemd-run /usr/local/bin/inema-entrypoint /usr/local/bin/inema-timer /usr/local/bin/inema-codex-ia /usr/local/bin/inema-voz /usr/local/bin/inema-whisper-groq

USER nmaldaner
ENV HOME=/home/nmaldaner \
    PATH=/home/nmaldaner/.local/bin:/home/nmaldaner/.npm-global/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin \
    DISPLAY=:99
WORKDIR /home/nmaldaner/projetos/inemaccbot
ENTRYPOINT ["/usr/local/bin/inema-entrypoint"]
