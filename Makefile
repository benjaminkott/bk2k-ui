# bk2k UI: tasks in one place. Run `make` or `make help`.
#
# Thin wrapper over npm and scripts/run.sh: start/stop/status/logs manage Storybook and the
# site in the background (logs and PIDs in .run/), everything else calls the npm scripts.

.DEFAULT_GOAL := help
RUN := scripts/run.sh

# Browser checks take ARGS, e.g. `make a11y ARGS=--changed` or `ARGS=--filter=forms-select`.
ARGS ?=

.PHONY: wt-new wt-merge wt-remove release verify verify-all help install tags start stop restart status logs dev check typecheck test build build-storybook a11y controls states bars spacing perf perf-use perf-scenes perf-load ssr visual icons texts size bundle-size outdated clean

wt-new: ## A temporary worktree for parallel work (NAME=<task>)
	@node scripts/worktree.mjs new $(NAME)

wt-merge: ## Put a worktree task on main as one commit and remove it (NAME=<task> MSG="<message>")
	@node scripts/worktree.mjs merge $(NAME) "$(MSG)"

wt-remove: ## Remove a worktree without a merge (NAME=<task>)
	@node scripts/worktree.mjs remove $(NAME)

help: ## Show this help
	@grep -hE '^[a-z0-9-]+:.*?## ' $(MAKEFILE_LIST) \
	  | awk 'BEGIN{FS=":.*?## "}{printf "  \033[36m%-16s\033[0m %s\n", $$1, $$2}'

install: ## Install dependencies
	npm install

start: ## Start Storybook (http://localhost:6020, STORYBOOK_PORT) and the site (http://localhost:6021, SITE_PORT) in the background
	@$(RUN) start

stop: ## Stop Storybook and the site
	@$(RUN) stop

restart: stop start ## Restart Storybook and the site

status: ## Do Storybook and the site run?
	@$(RUN) status

logs: ## Follow the logs of Storybook and the site
	@$(RUN) logs

dev: ## Run Storybook in the foreground
	npm run storybook

verify: ## To find a fault: typecheck, tests, build, browser checks on the changed stories
	@node scripts/verify.mjs

verify-all: ## verify with the browser checks on all stories
	@node scripts/verify.mjs --all

check: ## Typecheck and the generated parts, no tests (seconds; the workflow "Check" runs all tests on GitHub)
	@$(MAKE) --no-print-directory typecheck
	@node scripts/structure.mjs
	@node scripts/icon-imports.mjs --check
	@node scripts/text-parts.mjs --check
	@node scripts/element-tags.mjs --check

typecheck: ## TypeScript check
	npm run typecheck

test: ## The test files in ARGS (ARGS=src/components/bk-x.test.ts); without ARGS all. Full output in .run/test.log
	@node scripts/test.mjs $(ARGS)

a11y: ## axe-core WCAG 2.2 AA check of every story, light and dark
	@node scripts/a11y.mjs $(ARGS)

controls: ## Every control on every component docs page changes the story
	@node scripts/controls.mjs $(ARGS)

states: ## Simulated interaction states (data-state) look like the real ones; review page in .run/states
	@node scripts/states.mjs $(ARGS)

bars: ## Nothing in header, nav or status bar overlaps or sticks out, desktop to phone
	@node scripts/bars.mjs $(ARGS)

perf: ## Each element renders once, forces no layout, stays quiet and leaves nothing behind
	@node scripts/perf.mjs $(ARGS)

perf-use: ## What a user does (hover, keys, clicks, the wheel, a new width) renders and lays out only what changes
	@node scripts/perf.mjs --use $(ARGS)

perf-scenes: ## The time of large data and long gestures (ARGS="--scene=sequence,table"); compare two runs on this machine
	@node scripts/perf-scenes.mjs $(ARGS)

perf-load: ## How pages of an app load over a slow connection: files, rounds, renders, how much the page moves (after a build)
	@node scripts/load.mjs $(ARGS)

spacing: ## Text keeps off the edges of surfaces, tints keep off hairlines, list columns line up
	@node scripts/spacing.mjs $(ARGS)

ssr: ## Every component renders on a server (@lit-labs/ssr) and upgrades over that HTML in Chromium (needs the build)
	@node scripts/ssr.mjs $(ARGS)

visual: ## Screenshots of the touched stories against HEAD (at most 60; ARGS="--filter=<story-id prefix>"); review page in .run/visual
	@node scripts/visual.mjs $(ARGS)

build: ## Build the package into dist/ (+ custom-elements.json)
	npm run build

release: ## Release a tag that carries the build (VERSION=x.y.z for a new version, ARGS=--dry-run to try)
	@node scripts/release.mjs $(VERSION) $(ARGS)

build-storybook: ## Build static Storybook into storybook-static/
	npm run build-storybook

size: ## What each element costs an app: minified and gzip, with all it imports (after a build; ARGS="--filter=bk-chart")
	@node scripts/size.mjs $(ARGS)

bundle-size: ## Two example pages as single-file bundles without code splitting, with and without the condition bk-static (after a build)
	@node scripts/bundle-size.mjs $(ARGS)

icons: ## Regenerate the icons (src/icons/set/, src/icons/core.ts) from Material Symbols and the icon imports of the modules
	node scripts/icons.mjs
	node scripts/icon-imports.mjs

texts: ## Regenerate the text parts of the modules (src/i18n/parts/) and their imports from src/i18n.ts and src/i18n/de.ts
	node scripts/text-parts.mjs

tags: ## Regenerate the list of the tags of the library (src/internal/elements.ts) from src/components/
	node scripts/element-tags.mjs

outdated: ## List outdated npm packages (the rule: always latest)
	@npm outdated || true

clean: ## Remove build output
	rm -rf dist storybook-static custom-elements.json .run
