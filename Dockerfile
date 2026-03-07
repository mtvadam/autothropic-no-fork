FROM node:20.18.0-bookworm

# Build dependencies for native modules (node-pty, etc.)
RUN apt-get update && apt-get install -y \
    build-essential \
    g++ \
    python3 \
    make \
    pkg-config \
    libx11-dev \
    libxkbfile-dev \
    libsecret-1-dev \
    libkrb5-dev \
    git \
    && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# Copy package files first for better layer caching
COPY package.json package-lock.json .npmrc ./
COPY remote/package.json remote/package-lock.json remote/.npmrc remote/
COPY build/package.json build/package-lock.json build/
COPY build/npm/ build/npm/

# Install build/ deps first (needed by postinstall)
RUN cd build && npm install

# Install root deps
RUN npm install

# Install remote deps
RUN cd remote && npm install

# Copy the rest of the source
COPY . .

# Compile extensions
RUN npx tsc -p extensions/autothropic-preview/tsconfig.json && \
    npx tsc -p extensions/autothropic-agents/tsconfig.json && \
    npx tsc -p extensions/autothropic-graph/tsconfig.json

# Default: run the full compile
CMD ["node", "--max-old-space-size=8192", "./node_modules/gulp/bin/gulp.js", "compile"]
