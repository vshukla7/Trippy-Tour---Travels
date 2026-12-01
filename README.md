# Trippy Tour & Travels

A responsive, static website for Trippy Tour & Travels, a taxi and tour service based in Jwalapur, Haridwar, Uttarakhand, India. Visitors can explore tour packages and vehicles, request a booking, and send trip details to the business through WhatsApp.

## Features

- Responsive landing page with a scenic image slider and mobile navigation.
- Tour package, local taxi, outstation, and vehicle listings.
- Quick booking bar and booking forms with pickup and drop locations, travel date, pickup time, passenger count, and vehicle preferences.
- Booking request prefilled in WhatsApp for **+91 73512 81925**.
- Floating call and WhatsApp buttons.
- Contact information and location details.

## Run locally

This is a static site and does not require a build step or package installation.

1. Clone or download this repository.
2. From the project root, start a local HTTP server:

   ```sh
   python3 -m http.server 8000
   ```

3. Open <http://localhost:8000> in a browser.

You can also open `index.html` directly, though using a local server is recommended.

## Project structure

```text
.
├── assets/
│   └── images/       # Logo, vehicles, packages, and hero photography
├── css/
│   └── styles.css    # Responsive layout and visual styles
├── js/
│   └── app.js        # Slider, booking forms, date pickers, and WhatsApp flow
├── index.html        # Main page and booking form markup
└── README.md
```

## Booking flow

The website does not process payments or store bookings. Submitting a booking opens WhatsApp with a prefilled message containing the visitor's contact details and trip information. The visitor reviews and sends that message to confirm their request.

## Contact

- Phone / WhatsApp: [+91 73512 81925](tel:+917351281925)
- Additional helplines: +91 70375 11925, +91 87551 69987
- Email: [trippytourtravels@gmail.com](mailto:trippytourtravels@gmail.com)
- Address: Ganesh Vihar Colony, Jwalapur, Haridwar, Uttarakhand 249407, India

## License

See [LICENSE](LICENSE).
