export function buildEncodedString(type, data) {
  switch (type) {
    case "url":
      return data.url;

    case "wifi":
      return `WIFI:T:${data.security || "WPA"};S:${data.ssid};P:${data.password}${data.hidden ? ";H:true" : ""};;`;

    case "vcard":
      return [
        "BEGIN:VCARD",
        "VERSION:3.0",
        `N:${data.lastName || ""};${data.firstName || ""};;;`,
        `FN:${data.firstName || ""} ${data.lastName || ""}`.trim(),
        data.phone && `TEL:${data.phone}`,
        data.email && `EMAIL:${data.email}`,
        data.company && `ORG:${data.company}`,
        data.title && `TITLE:${data.title}`,
        "END:VCARD",
      ]
        .filter(Boolean)
        .join("\n");

    case "email":
      return `mailto:${data.address}?subject=${encodeURIComponent(data.subject || "")}&body=${encodeURIComponent(data.body || "")}`;

    case "sms":
      return `smsto:${data.phone}:${data.message || ""}`;

    case "location":
      return `geo:${data.lat},${data.lng}`;

    default:
      return "";
  }
}
