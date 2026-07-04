# Quince Hospitality — Digital Business Cards

Elegant digital business cards with QR codes for the Quince Hospitality team.

## Cards

| Page | Person |
|---|---|
| `/` | Team landing page |
| `/naser/` | Naser Saeed Al Breiki — Founder & Chief Executive Officer |
| `/abdelrahman/` | Abdelrahman Abu Shehab — Operation Director |

## Features

- **Save Contact** — one tap downloads a vCard (`.vcf`) that adds the contact
  straight to the phone's address book (works on iPhone and Android).
- **Two QR codes per card**:
  - **Web Link** — opens the digital card page (auto-adapts to whatever
    domain the site is hosted on, no configuration needed).
  - **Contact** — encodes the vCard itself, so scanning saves the contact
    directly even without internet access.
- **Quick actions** — Call, Email, WhatsApp, and Google Maps location.
- **Share & Copy Link** — native share sheet on mobile, clipboard fallback.
- **Download QR** — saves the QR code as a PNG for print (menus, signage,
  email signatures).
- Fully static, no build step, works on any static host.
- Branded design matching the printed Quince Hospitality cards (cream, gold,
  line-art quince logo), mobile-first and print-friendly.

## Hosting

Any static host works. For **GitHub Pages**: repository Settings → Pages →
deploy from the branch root. The QR "Web Link" codes automatically encode the
final URL of each card page.

## Structure

```
index.html              landing page
naser/index.html        card page
naser/contact.vcf       downloadable vCard
abdelrahman/index.html  card page
abdelrahman/contact.vcf downloadable vCard
assets/style.css        shared styles
assets/card.js          QR rendering, share, download logic
assets/qrcode.min.js    qrcode-generator v1.4.4 (MIT)
```

## Updating a card

Edit the person's `index.html` (visible details) and `contact.vcf`, and keep
the `CARD.vcard` string at the bottom of the `index.html` in sync — it is the
payload of the "Contact" QR code.
