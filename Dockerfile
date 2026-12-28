# The image of a release: built once by Jenkins and promoted as it is from dev to pro.
# The site is written when it starts, because its settings (version, environment) are in it.
FROM node:24-alpine
WORKDIR /home/node
COPY --chown=node:node package.json ./
COPY --chown=node:node public ./public
COPY --chown=node:node scripts ./scripts
COPY --chown=node:node src ./src
USER 1000
ENV NODE_ENV=production PORT=8080
EXPOSE 8080
CMD ["sh", "-c", "node scripts/build.mjs && exec node src/main.js"]
