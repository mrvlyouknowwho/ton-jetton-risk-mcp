FROM node:22-slim
WORKDIR /app
COPY package.json ./
RUN npm install --omit=dev --no-audit --no-fund
COPY index.mjs README.md ./
COPY analyzers ./analyzers
ENTRYPOINT ["node", "index.mjs"]
