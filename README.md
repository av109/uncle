# UNCLE Restaurant
Run npm ci and npm run dev. For production run npm run build followed by npm start -- -p 3500. With the production server running, npm test checks the page in headless Edge and prints a sample order link without sending it.

Menu entries are in app/data.json. The launch item is separate in app/shop.js. Add its confirmed price to prices there before offering a fixed total. WhatsApp orders require the customer to tap Send.

The hero uses generated food cutouts on curved Three.js meshes and a textured cylinder for the supplied high-resolution logo. Menu category photographs are illustrative Unsplash images. The original menu and sandwich photo are not needed at runtime.


