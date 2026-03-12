FROM node:20.11-alpine

WORKDIR /usr/src/app

COPY . .

RUN yarn install
RUN yarn build

CMD ["yarn", "start:dev"]
