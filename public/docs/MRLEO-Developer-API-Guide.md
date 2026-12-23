# MRLEO DIGITAL Developer API Guide
**API version:** 1  
**Platform:** MRLEO DIGITAL  
**Endpoint:** `https://boroytbohktoelzsaefh.supabase.co/functions/v1/smshub-api`

---

## 1. Overview

The MRLEO DIGITAL Developer API lets every signed-in user connect their applications to supported number ranges, number provisioning, SMS inbox checks and the public Radar activity feed.

All API actions use one HTTPS endpoint. Send a **POST** request with a JSON body and authenticate with your private API key.

### Available actions

| Action | Purpose |
|---|---|
| `getRanges` | Retrieve the available country, app and number-range catalogue. |
| `getFeed` | Retrieve public activity from the MRLEO SMS Radar feed. |
| `provisionNumber` | Request a number from a range and assign it to your developer account. |
| `getInbox` | Check messages for a number assigned to your account. |

## 2. Get instant access

1. Sign in to MRLEO DIGITAL.
2. Open **Developer API**.
3. Select **Generate API key** and give the key a name.
4. Copy the key immediately; it is displayed only once.

No application or manual approval is required. Every signed-in user can generate and use an API key immediately.

## 3. Endpoint and authentication

**Base endpoint**

```
https://boroytbohktoelzsaefh.supabase.co/functions/v1/smshub-api
```

**Required headers**

```
Content-Type: application/json
x-api-key: YOUR_MRLEO_API_KEY
```

Keep your key private. Make API calls from your own backend server. Never expose the key in browser JavaScript, public repositories, mobile app bundles, screenshots or client-side applications.

## 4. First request: get available ranges

Replace the placeholder with your own API key.

```bash
curl -X POST "https://boroytbohktoelzsaefh.supabase.co/functions/v1/smshub-api" \
  -H "Content-Type: application/json" \
  -H "x-api-key: YOUR_MRLEO_API_KEY" \
  -d '{"action":"getRanges"}'
```

## 5. API reference

Every action is sent to the same endpoint using a JSON request body.

### getRanges

Returns the currently available number ranges from the provider catalogue.

```json
{
  "action": "getRanges"
}
```

### getFeed

Returns privacy-safe public activity from the MRLEO SMS Radar feed. The server normalizes service and country, masks each phone number to the country calling code plus the final two digits, and only returns carrier names from an approved list. OTPs, message text, full phone numbers and unrecognized provider text are never returned.

```json
{
  "action": "getFeed"
}
```

A successful response is an array of objects with this shape:

```json
[
  {
    "service": "WhatsApp",
    "country": "NG",
    "time": "2026-12-23T12:00:00.000Z",
    "masked_number": "+234••42",
    "carrier": "MTN"
  }
]
```

- `service` is one of the supported fixed names, or `Other`.
- `country` is a two-letter country code; it is empty when the country cannot be identified.
- `time` is an ISO 8601 timestamp; it is empty when unavailable.
- `masked_number` contains only the country calling code and final two digits. It is empty when safe masking is not possible.
- `carrier` is a recognized carrier name from the server allowlist, or an empty string when it cannot be verified.
- No OTP, SMS body, message text, full phone number, or unrecognized provider label is included.

### provisionNumber

Requests a number from a range. The number is assigned to your developer account. API provisioning does not deduct from the user's MRLEO wallet.

```json
{
  "action": "provisionNumber",
  "range": "RANGE_ID"
}
```

Use the exact range identifier returned by `getRanges`.

### getInbox

Checks incoming messages for a number already assigned to your developer account. Requests for numbers not assigned to your account are rejected.

```json
{
  "action": "getInbox",
  "number": "+123456789"
}
```

Use the exact number returned when it was provisioned.

## 6. Recommended integration flow

1. **Discover:** Call `getRanges` and display the available ranges in your application.
2. **Select:** Let your user choose a range that is currently available.
3. **Provision:** Call `provisionNumber` with the exact range identifier.
4. **Store:** Save the assigned number in your own application.
5. **Check messages:** Call `getInbox` with that assigned number.

Provider stock and availability can change. Your application should handle unsuccessful requests gracefully and refresh the catalogue when appropriate.

## 7. API key management

- Any signed-in user can generate an API key immediately; no approval is required.
- Use separate keys for development and production where practical.
- A newly generated key is shown once. Copy it immediately and store it securely.
- Revoke a key from the Developer API page if it is exposed or no longer needed.
- Any application using a revoked key will lose access through that key.

Never send your API key to end users or include it in source control.

## 8. Important notes

- Number provisioning depends on live provider availability.
- Only numbers assigned to your developer account can be checked with `getInbox`.
- Use the latest catalogue returned by `getRanges`; availability may change.
- The API catalogue and supported actions may be updated over time. Check the Developer API page in MRLEO DIGITAL for the latest instructions.

---

**MRLEO DIGITAL · Developer API Documentation · Version 1.1**
