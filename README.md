# QR-Gen

A QR code generator that runs in the browser. Try it at [qr.mhlsq.ro](https://qr.mhlsq.ro).

![QR-Gen on a desktop screen](screenshots/desktop-1440.png)

## What it does

You can make codes for links, plain text, Wi-Fi networks, contacts (vCard), phone numbers, SMS, email, calendar events and places. For a place, search for an address, use your current location or drag the marker on the map.

You choose the colors and size, and the background can be transparent. Codes export as PNG, SVG or PDF, or you can share them directly, for example on WhatsApp.

QR-Gen is a progressive web app, so you can install it and generate codes offline.

## Run it locally

```bash
git clone https://github.com/alexmihalascu/QR-Gen.git
cd QR-Gen
npm install
npm run dev
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the development server |
| `npm run dev:host` | Same, reachable from your network |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Run ESLint |

## Built with

React, Vite and Material UI. Codes are drawn with qrcode.react, maps with Pigeon Maps, PDFs with jsPDF, and phone numbers are formatted with libphonenumber-js.

## License

[MIT](LICENSE)
