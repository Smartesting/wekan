FROM ubuntu:24.04
LABEL maintainer="tester-env"

ENV DEBIAN_FRONTEND=noninteractive
ENV NODE_VERSION=v24.16.0
ENV ARCHITECTURE=linux-x64

# System dependencies
RUN apt-get update && apt-get install -y --no-install-recommends \
    apt-utils gnupg gosu wget bzip2 g++ \
    iproute2 apt-transport-https libarchive-tools \
    curl python3 ca-certificates build-essential git \
    xz-utils \
    && rm -rf /var/lib/apt/lists/*

# Install Node.js 24.16.0 from official binary
RUN wget -q "https://nodejs.org/dist/${NODE_VERSION}/node-${NODE_VERSION}-${ARCHITECTURE}.tar.xz" -O /tmp/node.tar.xz && \
    tar -xJf /tmp/node.tar.xz -C /usr/local --strip-components=1 && \
    rm /tmp/node.tar.xz && \
    ln -sf /usr/local/bin/node /usr/local/bin/nodejs

# Create wekan user and app directories
RUN useradd --user-group --system --home-dir /home/wekan wekan && \
    mkdir -p /home/wekan/app /data && \
    chown --recursive wekan:wekan /home/wekan /data

# Install Meteor (curl runs as wekan, pipe-to-sh runs as root -> /root/.meteor)
RUN gosu wekan:wekan curl -sL https://install.meteor.com/ | /bin/sh && \
    mv /root/.meteor /home/wekan/ && \
    chown --recursive wekan:wekan /home/wekan/.meteor

# Verify Meteor works
RUN gosu wekan:wekan /home/wekan/.meteor/meteor --version

# Copy project metadata needed for meteor to recognize the project
COPY \
    .meteor/.finished-upgraders \
    .meteor/.id \
    .meteor/cordova-plugins \
    .meteor/packages \
    .meteor/platforms \
    .meteor/release \
    .meteor/versions \
    /home/wekan/app/.meteor/

COPY \
    package.json \
    package-lock.json \
    settings.json \
    /home/wekan/app/

COPY \
    tests \
    /home/wekan/app/tests/

COPY \
    packages \
    /home/wekan/app/packages/

RUN chown --recursive wekan:wekan /home/wekan/app

# Pre-install npm dependencies (caches them in the image).
# Set PUPPETEER_SKIP_DOWNLOAD to skip Chrome browser download in Docker.
# Override NODE_ENV so devDependencies (rspack bundler) are also installed.
WORKDIR /home/wekan/app
ENV PUPPETEER_SKIP_DOWNLOAD=true
RUN NODE_ENV=development gosu wekan:wekan /home/wekan/.meteor/meteor npm install --no-audit

# Increase Node.js heap for Meteor builds
ENV NODE_OPTIONS="--max-old-space-size=4096"
ENV TOOL_NODE_FLAGS="--max-old-space-size=4096"
ENV PORT=3000

EXPOSE 3000

USER wekan
WORKDIR /home/wekan/app

# Run Meteor in development mode.
# Source code dirs (client, server, models, config, imports, public)
# are bind-mounted at runtime via docker-compose for editable-source workflows.
CMD ["/home/wekan/.meteor/meteor", "run", "--port", "3000", "--settings", "settings.json"]
