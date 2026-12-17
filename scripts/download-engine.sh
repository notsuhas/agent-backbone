#!/bin/sh
set -eu
os=$(uname -s | tr '[:upper:]' '[:lower:]')
case "$(uname -m)" in
  arm64|aarch64) arch=arm64 ;;
  x86_64) arch=amd64 ;;
  *) echo "Unsupported architecture: $(uname -m)" >&2; exit 1 ;;
esac
case "$os/$arch" in
  darwin/arm64) sha=5ae537c1429e0d43b898ac4507bda8a3b87c1bc5f299c0ea4f1225e3b91b3cf8 ;;
  darwin/amd64) sha=86fc9677914608b1bfceb97d9fe518c4f8c615a3388f2447fd023fb83e54c38b ;;
  linux/arm64) sha=922e2920ea5db10227d6cd2da04b52fbab369e1dbd792cb5d4df35065f7c8bcc ;;
  linux/amd64) sha=b3b9b918166ea2b5eb6e4565bf0cf1b6d00499be3cf9d020a924c981d38d734c ;;
  *) echo "Unsupported platform: $os/$arch" >&2; exit 1 ;;
esac
mkdir -p vendor
curl --fail --location --silent --show-error "https://github.com/runkids/skillshare/releases/download/v0.38.6/skillshare_0.38.6_${os}_${arch}.tar.gz" -o vendor/engine.tar.gz
printf '%s  %s\n' "$sha" vendor/engine.tar.gz | shasum -a 256 -c -
tar -xzf vendor/engine.tar.gz -C vendor skillshare
