<img src="public/icon.png" alt="" width="72" align="right" />

# Doomsday Trainer

[![Test and publish image](https://github.com/PhilippeBaert/doomsday-trainer/actions/workflows/docker.yml/badge.svg)](https://github.com/PhilippeBaert/doomsday-trainer/actions/workflows/docker.yml)

> This project was vibe coded with [Claude Code](https://claude.com/claude-code).

A small web app for learning the [Doomsday rule](https://en.wikipedia.org/wiki/Doomsday_rule), John Conway's method for working out the day of the week of any date in your head.

![A wrong answer in the Full date module, with the four steps of the rule written out](docs/full-date-explained.png)

The rule has several parts that each need to become automatic. The app drills them one at a time, then all together.

## Modules

| #   | Module              | What you practise                                                                                |
| --- | ------------------- | ------------------------------------------------------------------------------------------------ |
| 1   | Weekday numbers     | Linking each day to its number: 0 = Sunday … 6 = Saturday. Number → day, day → number, or mixed. |
| 2   | Century anchors     | The anchor day of a century (1700 → 0, 1800 → 5, 1900 → 3, 2000 → 2).                            |
| 3   | Year offset         | The offset for the last two digits of a year, with both calculation methods explained.           |
| 4   | Doomsdays per month | The dates in each month that fall on the year's doomsday, with a mnemonic for each.              |
| 5   | Leap years          | Deciding whether a year is a leap year, with extra weight on the century exceptions.             |
| 6   | Full date           | The whole rule: a random date, you give the weekday.                                             |

Every module keeps a score, an average answer time and a stopwatch, and has an **i** button that explains the step it trains, with the reference tables. A wrong answer shows the correct one and how to get there, and waits until you continue; the stopwatch pauses while you read. Module 6 walks through all four steps of the rule.

![The Doomsdays per month module showing the answer for October](docs/doomsdays-per-month.png)

Settings (year ranges, direction and so on) are remembered in your browser. Scores are not stored and nothing is sent anywhere: the app is static files with no backend.

## Controls

| Key            | Action                                                  |
| -------------- | ------------------------------------------------------- |
| Space or Enter | Start, reveal the answer, continue after a wrong answer |
| 0 – 6          | Answer with a number                                    |
| L or Y / N     | Leap year / not a leap year (module 5)                  |

Everything also works by tapping, so it is usable on a phone.

## Run it locally

Needs Node.js 22 or newer.

```sh
npm install
npm run dev      # http://localhost:5173
npm test         # unit tests
npm run lint     # ESLint
npm run format   # Prettier
npm run build    # type-check and build into dist/
```

## Run it with Docker

A prebuilt image is published to the GitHub Container Registry on every push to `main`.

```sh
docker run -d --name doomsday-trainer -p 8080:80 ghcr.io/philippebaert/doomsday-trainer:latest
```

Then open `http://<host>:8080`.

The image is built for `linux/amd64`. To build it yourself on another architecture, clone the repo and run `docker build -t doomsday-trainer .`.

### Behind a reverse proxy

[`docker-compose.yml`](docker-compose.yml) runs the app without publishing a port, on its own Docker network:

```yaml
services:
  doomsday-trainer:
    image: ghcr.io/philippebaert/doomsday-trainer:latest
    container_name: doomsday-trainer
    restart: unless-stopped
    networks:
      - doomsday-net
    labels:
      # Icon shown on the Unraid Docker page
      net.unraid.docker.icon: https://raw.githubusercontent.com/PhilippeBaert/doomsday-trainer/main/public/icon.png

networks:
  doomsday-net:
    name: doomsday-net
```

Connect your proxy container to `doomsday-net` and forward your hostname to `http://doomsday-trainer:80`.

### Unraid

The simplest way is an ordinary Unraid container. Unraid then checks for new versions itself and shows **update ready** on the Docker page.

**Docker → Add Container**, and fill in:

| Field        | Value                                                                                   |
| ------------ | --------------------------------------------------------------------------------------- |
| Name         | `doomsday-trainer`                                                                      |
| Repository   | `ghcr.io/philippebaert/doomsday-trainer:latest`                                         |
| Icon URL     | `https://raw.githubusercontent.com/PhilippeBaert/doomsday-trainer/main/public/icon.png` |
| WebUI        | The address you open the app on, e.g. `http://[IP]:[PORT:80]`                           |
| Network Type | `Bridge`, or your reverse proxy's custom network                                        |

Then, depending on how you reach it:

- **Directly:** _Add another Path, Port, Variable…_ → **Port**, container port `80`, host port of your choice (e.g. `8080`). Open `http://<unraid-ip>:8080`.
- **Behind a reverse proxy:** add no port. Put the container on a custom network that the proxy is also on, and forward your hostname to `http://doomsday-trainer`, port `80`.

The app needs no paths and no variables. Press **Apply**.

To update: **Docker → Check for Updates**, then **apply update** next to the container.

#### With Compose Manager instead

**Add New Stack**, paste the Compose file above under **Edit Stack → Compose File**, and press **Compose Up**. Unraid does not check compose stacks for updates; press **Update Stack** to pull a newer image.

## How the rule works

For a date such as 14 July 1789:

1. **Century anchor.** 1700 → Sunday (0).
2. **Year offset.** 89 is 5 years past the zero year 84, plus 1 leap year → 6.
3. **Doomsday of the year.** 0 + 6 = 6 → Saturday.
4. **Nearest doomsday in the month.** 11 July is a doomsday, so it is a Saturday; 14 July is three days later → Tuesday.

## Project layout

```
src/
  App.tsx                 shell and module picker
  registry.ts             the list of modules, in display order
  types.ts                the TrainingModule interface
  modules/
    <module>/logic.ts       pure functions: the maths and the question picker
    <module>/logic.test.ts  unit tests
    <module>/index.tsx      the module's screen
  components/             score bar, keypad, year field
  hooks/                  quiz flow, stopwatch, persisted settings
  utils/                  small helpers
docker/nginx.conf         web server config for the image
.github/workflows/        tests, then builds and publishes the image
```

To add a module, create a folder under `src/modules/`, export a `TrainingModule` from its `index.tsx`, and add it to the array in `src/registry.ts`. Modules that ask a question answered by one key can use `useDigitQuiz` from `src/hooks/`.

The calendar maths in every `logic.ts` is tested against JavaScript's own `Date`.

## Built with

React, TypeScript and Vite; served by nginx in the container.

## License

[MIT](LICENSE)
