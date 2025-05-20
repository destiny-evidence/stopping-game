# Stopping app

## Installation
Make sure nvm is installed https://github.com/nvm-sh/nvm

Then install and use the node version for this project

```bash
nvm install v22.16.0
nvm use v22.16.0
```

Now install the npm packages we need for this app
```bash
npm install
```

## Data
Download the database of screening runs from mycloud and put it in `src/lib/data`

```

https://cloud.pik-potsdam.de/index.php/s/FpT5bMSrEtyiCn6
curl -u "FpT5bMSrEtyiCn6:mcc-pik" -H "X-Requested-With: XMLHttpRequest" "https://cloud.pik-potsdam.de/public.php/webdav?file=experiments.sql" --output experiments.sql


```

## Developing

You can run the stopping app locally with

```bash
npm run dev

# or start the server and open the app in a new browser tab
npm run dev -- --open
```

## Building

To create a production version of the app:

```bash
npm run build
```

You can preview the production build with `npm run preview`.

> To deploy your app, you may need to install an [adapter](https://kit.svelte.dev/docs/adapters) for your target environment.
