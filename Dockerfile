#-----------------collect the files and check them------------
FROM node:24-alpine AS build
WORKDIR /src
COPY index.html script.js ./public/
COPY images ./public/images/
COPY api ./api/
COPY docker/server.js ./
# stop the build if any javascript has a syntex error
RUN node --check server.js && node --check public/script.js && node --check api/coupon.js
# ---------- Stage 2: the final image that runs ----------
FROM node:24-alpine AS production
ENV NODE_ENV=production
WORKDIR /app
# take only the checked files from stage 1
COPY --from=build /src ./
USER node
EXPOSE 3000
CMD ["node", "server.js"]
