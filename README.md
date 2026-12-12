# UNCLE Restaurant
Run npm ci and npm run dev. For production run npm run build followed by npm start -- -p 3900. With the production server running, npm test checks the page in headless Edge and prints a sample order link without sending it.

Menu entries are in app/data.json. The launch item is separate in app/shop.js. Add its confirmed price to prices there before offering a fixed total. WhatsApp orders require the customer to tap Send.

The hero uses generated food cutouts on curved Three.js meshes and a textured cylinder for the supplied high-resolution logo. The starter image is generated paneer tikka. Other menu categories use illustrative Unsplash images. The original menu and sandwich photo are not needed at runtime.



## Delivery
app/distance.mjs holds the owner-provided coordinates and straight-line fee thresholds. All distances above 2 km cost INR 20 with no city restriction. The map loads Leaflet and OpenStreetMap tiles on demand. Review the delivery pin and amount before accepting a WhatsApp message. The browser checks the pin, not the typed street address. No customer details are saved to the cart.

Deploy the project root on Vercel with the Next.js preset. GPS requires HTTPS or localhost. No backend credentials are needed.
