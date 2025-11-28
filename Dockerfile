# Multi-stage build for optimal image size
FROM node:18-alpine AS builder

WORKDIR /app

# Install dependencies
COPY package*.json ./
# Use legacy peer deps in builder to avoid strict resolution issues there
# (we'll prune dev deps later and copy only production node_modules)
RUN npm ci --legacy-peer-deps --no-audit --no-fund

# Build the application
COPY . .
RUN npm run build

# Remove dev dependencies so node_modules contains only production deps
# This makes it safe to copy node_modules into the production image
RUN npm prune --production

# Production stage
FROM node:18-alpine

WORKDIR /app

# Copy built application and production node_modules from the builder stage.
# We prune dev deps in the builder, so this avoids re-resolving deps in the
# final stage and prevents peer-dependency conflicts during image build.
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/migrations ./migrations

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=10s --start-period=5s --retries=3 \
  CMD node -e "require('http').get('http://localhost:3000', (r) => {if (r.statusCode !== 200) throw new Error(r.statusCode)})"

# Start the server
CMD ["node", "dist/index.cjs"]
