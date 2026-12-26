FROM mcr.microsoft.com/devcontainers/javascript-node:1-22-bookworm

USER root

RUN apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl gnupg \
    && curl -sLf --retry 3 --tlsv1.2 --proto "=https" \
      https://packages.doppler.com/public/cli/gpg.DE2A7741A397C129.key \
      -o /tmp/doppler-cli-key.asc \
    && gpg --dearmor --output /usr/share/keyrings/doppler-archive-keyring.gpg \
      /tmp/doppler-cli-key.asc \
    && rm /tmp/doppler-cli-key.asc \
    && echo "deb [signed-by=/usr/share/keyrings/doppler-archive-keyring.gpg] https://packages.doppler.com/public/cli/deb/debian any-version main" \
      > /etc/apt/sources.list.d/doppler-cli.list \
    && apt-get update \
    && apt-get install -y --no-install-recommends doppler \
    && rm -rf /var/lib/apt/lists/*

USER node
