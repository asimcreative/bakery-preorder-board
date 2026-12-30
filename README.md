# Bakery Pre-order Board: free, open-source cake pre-order and pickup system for bakeries and home bakers, with a daily bake list and a pickup counter board

[![Live demo](https://img.shields.io/badge/live%20demo-open-8b2d4f?style=flat-square)](https://asimcreative.github.io/bakery-preorder-board/) [![CI](https://github.com/asimcreative/bakery-preorder-board/actions/workflows/ci.yml/badge.svg)](https://github.com/asimcreative/bakery-preorder-board/actions/workflows/ci.yml) [![License: MIT](https://img.shields.io/badge/license-MIT-blue?style=flat-square)](LICENSE)

Bakery Pre-order Board is a free, open-source cake and bakery pre-order system that lets customers order for a pickup day and time from their phone, while the bakers see one bake list for each day and the counter sees which orders are ready. It runs in the browser with sample data, so you can try every screen without creating an account.

[![Watch the demo video](docs/poster.png)](https://asimcreative.github.io/bakery-preorder-board/docs/demo.mp4)

**[Watch the demo video](https://asimcreative.github.io/bakery-preorder-board/docs/demo.mp4)** · **[Open the live demo](https://asimcreative.github.io/bakery-preorder-board/)** · No sign-up, no install. Sample data loads on first visit.

## Try the live demo

| Screen | What it shows | Open |
|---|---|---|
| Order online | The customer screen: pick cakes, sizes, flavours and writing, choose a pickup day and time slot, then follow the order until it is ready. | [Open](https://asimcreative.github.io/bakery-preorder-board/demo/#/shop) |
| Orders | Every pre-order with search and filters; open one to change the pickup time, items, advance, note or status, or print a slip. | [Open](https://asimcreative.github.io/bakery-preorder-board/demo/#/orders) |
| Bake list | What to make for any day, added up from all orders, with the writing for each cake, tick boxes and a print button. | [Open](https://asimcreative.github.io/bakery-preorder-board/demo/#/bake) |
| Pickup board | Today's orders in Being made, Ready and Collected, with the balance to take, late warnings, a chime and a call-out voice. | [Open](https://asimcreative.github.io/bakery-preorder-board/demo/#/pickup) |
| Report | Sales from collected orders, best sellers, cash and bank transfer, and the order book for the next 7 days. | [Open](https://asimcreative.github.io/bakery-preorder-board/demo/#/report) |
| Products and settings | Add and edit products, sizes and prices, pause an item, and set the currency, hours, slot length and orders per slot. | [Open](https://asimcreative.github.io/bakery-preorder-board/demo/#/products) |

Tip: Open the order screen on your phone and the pickup board or bake list on your laptop in the same browser, or in two tabs side by side, then place an order and watch it arrive.

## Screenshots

**Customers pick cakes and bakes on their phone**

![Customers pick cakes and bakes on their phone](docs/screenshots/1-order.png)

**Choose the size and add writing for the top of the cake**

![Choose the size and add writing for the top of the cake](docs/screenshots/2-cake-options.png)

**Pick a pickup day and a free time slot**

![Pick a pickup day and a free time slot](docs/screenshots/3-pickup-slot.png)

**Staff search, filter and edit every pre-order**

![Staff search, filter and edit every pre-order](docs/screenshots/4-orders.png)

**The bake list adds up each day's orders, with every cake's writing**

![The bake list adds up each day's orders, with every cake's writing](docs/screenshots/5-bake-list.png)

**The pickup board shows what is ready and the balance to take**

![The pickup board shows what is ready and the balance to take](docs/screenshots/6-pickup.png)

**The owner sees sales, best sellers and the week ahead**

![The owner sees sales, best sellers and the week ahead](docs/screenshots/7-report.png)

**Edit products and prices, pause an item and set pickup slots**

![Edit products and prices, pause an item and set pickup slots](docs/screenshots/8-products.png)

## Features

- **Order from a phone:** Customers browse cakes and bakes, pick size, flavour and quantity, and add writing for the top of the cake.
- **Pickup day and time slots:** Customers choose a day and a time slot; full slots close on their own and the number left is shown.
- **Notice rules:** Each product has its own days of notice, so a cake cannot be booked for today if it needs a day to make.
- **Order tracking:** The customer sees the order move from Received to Baking to Ready to collect, with the amount to pay at pickup.
- **Bake list by day:** All orders for a day are added up by product, size and flavour, with every cake writing listed and tick boxes for the bakers.
- **Pickup board:** The counter sees what is being made, what is ready and what is collected, with late warnings and search by name, phone or number.
- **Advance and balance:** Record an advance in cash or by bank transfer; the board shows the balance and staff mark how it was paid at handover.
- **Chime and call-out:** Once sound is turned on, the counter hears a chime for new and ready orders and can call an order number out loud.
- **Edit any order:** Change the pickup day or time, quantities, advance, note or status, cancel or restore, and undo a status change.
- **Print slips and lists:** Print an order slip or the day's bake list with tick boxes for the kitchen wall.
- **Sales report:** Sales from collected orders by day or hour, average order, best sellers, cash and bank transfer, and the coming week's order book.
- **Live sync:** Screens open in the same browser update each other within a second, with no server.

## How it works

1. The customer opens the order page, picks cakes and bakes and adds the writing for the cake.
2. They choose a pickup day and a free time slot, enter a name and mobile number and place the pre-order.
3. The bakers open the bake list for that day and see everything to make, added up, with each cake's writing.
4. As orders are made they move to Baking and then Ready, and the customer's phone shows the change.
5. At the counter, staff find the order, take the balance in cash or by bank transfer and hand it over.
6. The owner checks sales, best sellers and the order book, and edits products, prices and pickup slots.

## Who it is for

It is for bakery and home baker owners who take cake and bakery orders by phone or chat and keep them in a notebook, and want to see how online pre-orders with pickup slots would work before they spend money on it. Owners see the full flow, from the customer's order to the bake list, the pickup counter and the week's sales. Developers who build systems for bakeries get small, readable plain JavaScript they can take apart and reuse.

## Run it on your own computer

It is plain HTML, CSS and JavaScript with no build step and no server code.

1. Download or clone this repository: `git clone https://github.com/asimcreative/bakery-preorder-board.git`
2. In the folder, start any static file server, for example `python -m http.server 8000`
3. Open `http://localhost:8000/` in your browser.

To change the sample data, menu or settings, edit `demo/data.js` (products, groups, settings and the sample orders). The look is in `demo/css/app.css` and each screen is a file in `demo/screens/`.

## What this demo leaves out

This is a demo with no server, so data lives in one browser: a customer's phone and the bakery's laptop do not share orders with each other. A real setup needs a small server and database for that. The sample data starts fresh each day so today always has orders. There are no staff accounts, so anyone with the link can open the staff screens. There are no online or card payments; an advance or Paid only records cash or a bank transfer that staff have received. It does not send SMS or WhatsApp messages, track ingredients or stock, or handle delivery. There is no tax on orders; if a tax applies to your business, check the rate and rules where you work.

## Need a custom version?

[Aymeetech](https://aymeetech.com) builds this kind of system for real businesses, with a real database, staff accounts, online payments, your own branding and support.

## FAQ

### How does a cake pre-order system work?

Customers choose what they want and a pickup day and time ahead of time. The bakery sees every order for each day in one list, bakes to that list and has the order ready at the time the customer picked.

### Can customers write a message on the cake?

Yes. Products marked for writing have a box for up to 30 letters. The writing shows on the bake list, the order and the pickup card, so the decorator and the counter see the same words.

### How do pickup time slots stop the bakery from getting too many orders?

You set the slot length and how many orders each slot can take in Settings. When a slot has that many orders it shows as full and customers pick another time.

### Can I take an advance payment for big cake orders?

You can record an advance and how it was paid, cash or bank transfer, on each order. The demo does not take online or card payments; it keeps a record of money staff have received.

### Can the bakery stop taking orders for one item?

Yes. Turn off Taking orders for a product on the products screen and it shows as not taking orders on the customer screen at once.

### Is Bakery Pre-order Board free?

Yes. It is open source under the MIT license. You can use it, change it and use it for clients.

### Where is the data stored?

In your own browser (localStorage). Nothing is sent to a server, so the demo works offline, but data on one device is not shared with another device.

### Can I use it for a real business?

Use it to try the idea, show a client or start your own version. A real business usually needs a database, staff accounts and backups, which this demo leaves out on purpose.

### Can I get a custom version?

Yes. [Aymeetech](https://aymeetech.com) builds custom versions with a real database, staff accounts, online payments and your branding.

## Contributing

Bug reports and pull requests are welcome. See [CONTRIBUTING.md](CONTRIBUTING.md). Run `npm test` before you open a pull request.

## License

MIT. Made by [Muhammad Asim Saleem](https://www.asimsaleem.dev). More free projects: [asimcreative.github.io](https://asimcreative.github.io/).
