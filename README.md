# Winkol

**[Open Winkol on Render](https://winkol.onrender.com)**

Winkol is a storefront prototype for Karnataka. It brings regional drink listings, mixers, snacks and other bar essentials into one searchable catalogue. You can compare pack sizes and reference prices, check a sample PIN code, build a cart and follow a simulated order through confirmation.

The catalogue includes three kinds of price information. Some products have a regional reference price, others use a sample value, and a few have no price available. Winkol keeps these differences visible from the product card through to the cart. That makes it possible to explore how a shopping interface behaves when its underlying data is incomplete.

> **Demo only.** Listings do not indicate live stock. The site accepts no payments, creates no real orders and arranges no deliveries. A successful PIN check only means that the location appears in the demo dataset.

## Try the complete flow

You can explore the main features with a single snack item and a sample Bengaluru PIN code. There is no need to share your actual location.

1. **Open the [storefront](https://winkol.onrender.com).** The top bar contains the catalogue search, location control, theme switch and cart count. Scroll down to browse by category.
2. **Choose Snacks.** Find roasted salted peanuts and check the pack size and sample price. Select **Add** once. The cart count should change from zero to one.
3. **Review the cart.** Increase the quantity to two, check the estimated subtotal, then remove one unit. The product stays in the cart until its quantity reaches zero.
4. **Try checkout without a location.** On a fresh visit, selecting **Simulate checkout** prompts you to choose a city and enter a PIN code. The item stays in your cart while you do this.
5. **Set the demo location.** Select Bengaluru, enter `560001` and choose **Check location**. Once the coverage message appears, return to your cart.
6. **Confirm the simulation.** Select **Simulate checkout** again. A successful response includes a reference beginning with `DEMO-`, the item count and a reminder that no payment or delivery is involved.

The cart retains its contents after confirmation. You can immediately try another quantity, change the location or remove the item and inspect the empty state.

## Exploring the catalogue

The home page gives you two starting points. Use the category buttons when you want to browse a collection, or use search when you already have a name, product type or pack size in mind.

The catalogue includes beer, wine, whisky, vodka, gin, rum, brandy and other spirits. Separate categories cover snacks, ice, water and mixers. Product cards display the item name, pack size and available pricing information. Thumbnails help distinguish items that have similar names or several variants.

A product name alone can be ambiguous. Two entries may share a brand while representing different bottle sizes or packs. Winkol keeps the pack description alongside the name in the cart, so you can confirm which version you selected without returning to the catalogue.

The results area shows how many products match your selection. **Show more products** expands the current list in batches. **Clear filters** gives you a way back to the full collection after a narrow search.

## Search and suggestions

Winkol builds a searchable text entry for each product from its name, category and size. The search function splits a query into words and checks that every word appears in the entry. This lets a visitor combine details in a single search.

For example, try searching for `peanuts`, then add `200` to narrow the results by pack size. Compare that with searching for `snacks`, which matches a broader category. The difference illustrates how a few extra characters can narrow a long product list.

The suggestion panel shows up to six results while you type. When more matches exist, you can move from the short list to the full set. Selecting a suggestion focuses the catalogue on that product. If there are no matches, the page displays an empty result message so you can revise the query.

A failed catalogue request produces a separate message asking you to refresh. This distinction matters because changing a search term can fix an empty search, while a failed request means the catalogue itself has not loaded.

## Understanding the price labels

| Label | Meaning | Effect on the cart |
| --- | --- | --- |
| Reference price | A value from the regional catalogue or guide | Included in the estimated subtotal |
| Sample price | An illustrative value supplied for the demo | Included in the estimated subtotal |
| Price unavailable | The catalogue has no usable amount for that variant | Excluded from the subtotal with an explanation |

Consider two packs of roasted salted peanuts at a sample price of ₹65 each. The estimated subtotal is ₹130. Add one pack of salted popcorn at ₹55 and the estimate becomes ₹185. The cart count reads three because it counts individual units across both product rows.

Now consider a cart containing one priced item and another item with an unavailable price. Winkol includes only the known amount and identifies the omission. If every selected item lacks a price, the cart reports that prices are unavailable. It avoids presenting a misleading total of ₹0.

The storefront links to regional price guides for context. The bundled data represents a snapshot, so the displayed amounts can differ from current prices. There is no inventory reservation or final billing step.

## Location and coverage

Winkol checks a city and PIN code together. Its coverage list contains a small set of examples across four Karnataka cities. These values are useful for reproducing the demo without entering personal address details.

| City | Example PIN codes |
| --- | --- |
| Bengaluru | `560001`, `560034`, `560038` |
| Mysuru | `570001`, `570002`, `570004` |
| Mangaluru | `575001`, `575002`, `575003` |
| Hubballi | `580020`, `580021`, `580023` |

Try entering `570001` while Bengaluru is selected. The value has the expected six-digit format, but the combination falls outside the Bengaluru sample list. Change the city to Mysuru and check again. This demonstrates the difference between a correctly formatted PIN code and a covered location.

**Use device location** is optional. If you grant browser permission, the page compares the reported coordinates with the approximate locations of the demo cities. A nearby match can suggest a city. You still enter the PIN and confirm coverage manually. If location access is unavailable or declined, the city selector remains usable.

## Cart behavior and saved preferences

Each product has a unique identifier. The cart associates that identifier with a quantity, allowing different sizes of the same product to stay in separate rows. The controls support up to 20 units of each item. Reducing a quantity to zero removes the row, and an empty cart disables checkout.

Winkol saves the cart, selected location and theme in the browser’s local storage. Refreshing the page in the same browser normally restores those choices. A different browser or device has its own state. Clearing site data removes the saved information.

You can switch between light and dark themes while browsing. If browser storage is unavailable, the current session can still hold changes in memory, although a later visit may start with the defaults.

## How the application works

The [storefront](index.html) contains the page structure, styling and browser interactions. The [API module](api.mjs) builds the product catalogue, checks location coverage and validates simulated orders. The frontend uses three routes on the same host.

| Request | Responsibility |
| --- | --- |
| [GET /api/catalog](https://winkol.onrender.com/api/catalog) | Supplies categories, products, city suggestions and pricing context |
| `POST /api/location` | Validates a city and PIN code and returns the coverage result |
| `POST /api/checkout` | Checks coverage, product identifiers and quantities before returning a demo reference |

The checkout handler validates the submitted information again. For example, an unknown product identifier or a quantity above the allowed maximum fails even if a request comes from outside the normal cart controls.

Regional entries live in [Karnataka prices](karnataka-prices.json) and the [Bengaluru beer catalogue](bengaluru-beers.json). The [image map](drink-images.json) connects listings with visual assets. The [build script](build.mjs) packages the storefront and its resources, and the [Node.js server](dev.mjs) serves the application on Render.

## Testing and project scope

The [automated tests](test/worker.test.mjs) check product identifiers, image references, supported PIN codes, invalid quantities, malformed requests and checkout responses. The [browser checks](test/browser_qa.py) cover interactions that depend on the visible interface. Together they make it possible to check both the rules behind a transaction and the steps a visitor follows.

The current project ends at a simulated confirmation. A production storefront would need independently maintained product data, verified inventory, account management, appropriate eligibility controls and a separate process for fulfillment. Those capabilities are outside the scope of this public demo.
