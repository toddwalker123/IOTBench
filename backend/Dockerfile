FROM node:16.16.0-slim

ARG serviceName

# user for the start command
ENV serviceName=${serviceName}
RUN mkdir -p /usr/src/app
WORKDIR /usr/src/app
COPY . .
RUN npm install
RUN npm --registry https://registry.npm.taobao.org install -g nx
RUN nx build ${serviceName}
ENTRYPOINT node dist/apps/${serviceName}/main.js
