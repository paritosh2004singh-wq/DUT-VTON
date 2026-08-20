FROM oven/bun:1-alpine
WORKDIR /app

# Copy lockfile and package manifest for layer caching
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile

# Copy source code
COPY . .

# Vite dev server default port
EXPOSE 5173

# Bind to 0.0.0.0 so it is accessible outside the container
CMD ["bun", "run", "dev", "--", "--host", "0.0.0.0"]
