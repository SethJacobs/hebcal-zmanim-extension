# Privacy Policy

**Last updated:** August 12, 2025

This Chrome extension (“Hebcal Zmanim”) displays daily zmanim by requesting public data from Hebcal’s API.

## What data we store
We use `chrome.storage.sync` to store:
- ZIP code (fallback if geolocation is disabled/unavailable)
- Candle-lighting offset (minutes)
- Zman method selection (MGA or GRA)
- Tzeit method selection
- Whether to use geolocation

No account, unique identifier, or profile is created.

## Geolocation
If enabled in Options, location is read within the popup session to fetch zmanim for your coordinates. It is not retained by the extension and is only transmitted to Hebcal as part of the API request.

## Network requests
The extension calls `https://www.hebcal.com/zmanim` with either ZIP or latitude/longitude and the candle-lighting offset. As with any web request, your IP address is visible to the destination server. The extension does not add any personal data.

## Third parties
No analytics or ad SDKs are used. Only Hebcal is contacted to obtain zmanim data.

## Children’s privacy
Not directed to children under 13 and does not knowingly collect personal information.

## Changes
We may update this policy; changes will appear on this page with the updated date.

## Contact
Questions? Open a GitHub issue or email: replace-me@example.com.
