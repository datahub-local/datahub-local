// Real reference media for the hardware page. Each image keeps its source and
// credit so the panel stays honest about provenance. The 3D models are built
// from these references; the images themselves are only shown as thumbnails.

const local = (file, alt, caption, credit, fit = "cover") => ({
  src: `../../assets/img/hardware/${file}`,
  alt,
  caption,
  credit,
  fit,
});

const photoCredit = "Photo: Alvaro Santos Andres, December 2026";
const chuwiCredit = "Image: CHUWI";
const orangepiCredit = "Image: OrangePi";
const cwwkCredit = "Image: CWWK";
const lenovoCredit = "Lenovo Hardware Maintenance Manual, 2021";

export const DEVICE_IMAGES = {
  rack: {
    image: local(
      "rack.webp",
      "The homelab rack on its shelf",
      "December 2026 reference photo, when the Legion charger sat on the roof",
      photoCredit,
      "contain",
    ),
  },
  chuwiaubox: {
    image: local(
      "chuwiaubox.webp",
      "CHUWI AuBox front and rear ports",
      "CHUWI AuBox front and rear I/O",
      chuwiCredit,
      "contain",
    ),
  },
  hsw: {
    image: local(
      "switch.webp",
      "HORACO HC-SWTGW218AS. Image: HORACO.",
      "HORACO HC-SWTGW218AS. Image: HORACO.",
      null,
      "contain",
    ),
  },
  orpi4: {
    image: local(
      "orpi4lts.webp",
      "OrangePi 4 LTS board",
      "OrangePi 4 LTS",
      orangepiCredit,
      "contain",
    ),
  },
  "orpi5b-1": {
    image: local(
      "orpi5b.webp",
      "OrangePi 5B board layout",
      "OrangePi 5B board layout",
      orangepiCredit,
      "contain",
    ),
  },
  "orpi5b-2": {
    image: local(
      "orpi5b.webp",
      "OrangePi 5B board layout",
      "OrangePi 5B board layout",
      orangepiCredit,
      "contain",
    ),
  },
  "orpi5b-3": {
    image: local(
      "orpi5b.webp",
      "OrangePi 5B board layout",
      "OrangePi 5B board layout",
      orangepiCredit,
      "contain",
    ),
  },
  cwwk: {
    image: local(
      "cwwk.webp",
      "CWWK Pocket NAS N305 front I/O",
      "CWWK Pocket NAS, N305 version",
      cwwkCredit,
      "contain",
    ),
  },
  psu: {
    image: local(
      "psu.webp",
      "Historical photo of the Lenovo Legion charger on top of the rack",
      "Earlier position of the Lenovo Legion charger. It now sits behind the rack.",
      photoCredit,
      "contain",
    ),
  },
  pdu: {
    image: local(
      "pdu.webp",
      "Power strip with two white and two black plugs at the bottom of the rack",
      "The power strip and plugs at the bottom of the rack",
      photoCredit,
      "cover",
    ),
  },
  ups: {
    image: local(
      "ups.webp",
      "CyberPower CP1500EPFCLCD. Image: CyberPower.",
      "CyberPower CP1500EPFCLCD. Image: CyberPower.",
      null,
      "contain",
    ),
  },
  legion: {
    image: local(
      "legion-plan.webp",
      "Lenovo Legion 5 service manual exploded view",
      "Lenovo service manual exploded view, 15-inch model",
      lenovoCredit,
      "contain",
    ),
  },
};

export function deviceImage(deviceId) {
  return DEVICE_IMAGES[deviceId]?.image;
}
