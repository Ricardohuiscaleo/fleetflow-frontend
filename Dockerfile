FROM node:22-alpine AS builder
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm install
COPY . .

# Compilar Tailwind v4 a CSS plano (PostCSS falla con Turbopack en Docker)
RUN npx @tailwindcss/cli -i src/app/globals.css -o src/app/globals.output.css && \
    mv src/app/globals.output.css src/app/globals.css

RUN npm run build

FROM node:22-alpine AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
EXPOSE 3000
CMD ["node", "server.js"]
