# UNCLE Restaurant

A menu and checkout for ordering food over WhatsApp. Choose items and enter delivery details to prepare an order. The customer reviews the message in WhatsApp and taps Send to place it.

Menu entries live in `app/data.json`. The launch item has its own price in `app/shop.js`. Add the confirmed price there before quoting a fixed total. Delivery and order handling are in `app/checkout.js`.

## Run locally

With Node.js and npm installed, run these commands from the repository root.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal.

For a production check, run `npm run build` and `npm start -- -p 3900`. With that server running, `npm test` uses headless Edge to print a sample order link without sending it.

The hero uses generated food cutouts on curved Three.js meshes and a textured cylinder for the supplied high-resolution logo. The starter image is generated paneer tikka. Other menu categories use illustrative Unsplash images. The original menu and sandwich photo are not needed at runtime.



## Delivery
app/distance.mjs holds the owner-provided coordinates and straight-line fee thresholds. All distances above 2 km cost INR 20 with no city restriction. The map loads Leaflet and OpenStreetMap tiles on demand. Review the delivery pin and amount before accepting a WhatsApp message. The browser checks the pin, not the typed street address. No customer details are saved to the cart.

Deploy the project root on Vercel with the Next.js preset. GPS requires HTTPS or localhost. No backend credentials are needed.
