# Tab Roundup

A Chrome extension that collects your open DoorDash tabs and generates a clean, shareable HTML file — so you can send dinner options to someone without copy-pasting a dozen links.

![Screenshot](screenshot.png)

## How to Install

1. Clone or download this repo
2. Open Chrome and go to `chrome://extensions`
3. Enable **Developer mode** (top right toggle)
4. Click **Load unpacked** and select the `extension/` folder

## How to Use

- Open a few DoorDash restaurant pages in Chrome tabs
- Click the Tab Roundup icon in your toolbar
- Hit **Download dinner-options.html** and send the file to whoever's picking

## How It Works

Tab Roundup reads the URLs of your open DoorDash tabs, extracts restaurant names from the URL slugs, and bundles them into a single self-contained HTML file. No data leaves your browser — it's all done locally. The recipient just opens the file in any browser to see a card layout of the options, with links back to DoorDash and an "Open All" button.

## License

MIT
