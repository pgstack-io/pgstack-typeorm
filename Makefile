.PHONY: install build test publish deprecate unpublish

install:
	pnpm install

build:
	pnpm run build

test:
	pnpm run test

publish: build
	npm publish --access public

deprecate:
	npm deprecate "@bemi-db/typeorm" "This package has been renamed to @pgstack-io/typeorm. Please install @pgstack-io/typeorm instead."

unpublish:
	@test -n "$(VERSION)" || (echo "Usage: make unpublish VERSION=x.y.z" && exit 1)
	npm unpublish @bemi-db/typeorm@$(VERSION) --force
