// Content for the interactive hardware page. Geometry lives in builders.js.
// Specs are taken from the published product pages and service manuals linked
// in `sources`. Fastener counts come from those documents where they exist.

export const RACK = {
  name: "DeskPi RackMate T1-Plus",
  width: 28.1,
  depth: 26,
  height: 38,
  units: 6,
};

export const DEVICE_GROUPS = [
  { label: "Top shelf", ids: ["chuwiaubox"] },
  { label: "Network shelf", ids: ["hsw"] },
  { label: "SBC shelf", ids: ["orpi4", "orpi5b-1", "orpi5b-2", "orpi5b-3"] },
  { label: "Storage shelf", ids: ["cwwk", "usb-psu"] },
  { label: "Power", ids: ["psu", "pdu", "ups", "rear-splitter", "chuwi-psu", "nas-psu"] },
  { label: "Beside the rack", ids: ["legion"] },
  { label: "Frame", ids: ["rack"] },
];

const orangePi5bSpecs = [
  ["SoC", "Rockchip RK3588S, 8 nm"],
  ["CPU", "4× Cortex-A76 at 2.4 GHz, 4× Cortex-A55 at 1.8 GHz"],
  ["GPU / NPU", "Mali-G610 MP4, 6 TOPS NPU"],
  ["RAM", "16 GB LPDDR4/4X, soldered"],
  ["Storage", "Onboard eMMC and microSD"],
  ["Network", "1× Gigabit Ethernet, Wi-Fi 6, Bluetooth 5.3"],
  ["Power", "USB-C, 5 V at 4 A"],
  ["Size", "100 × 62 mm"],
];

const orangePi5bSources = [
  {
    label: "OrangePi 5B specifications",
    url: "http://www.orangepi.org/html/hardWare/computerAndMicrocontrollers/details/Orange-Pi-5B.html",
  },
  {
    label: "OrangePi 5B wiki: board layout",
    url: "http://www.orangepi.cn/orangepiwiki/index.php/Orange_Pi_5B#布局",
  },
];

function partFact(id, name, label, summary, fastener, specs = [], steps = [], caution = "") {
  return { id, name, label, summary, fastener, specs, steps, caution };
}

const upsCaution = "The UPS can retain a dangerous charge after you unplug it. The battery pack is heavy. There are no user-serviceable parts beyond the battery.";
const upsInternals = {
  intro: "The lower front cover slides away to expose the replaceable cartridge. The power electronics stay inside the closed main enclosure. The harness is schematic. Follow the CyberPower manual for battery replacement.",
  caution: upsCaution,
  parts: [
    { id: "case", name: "Tower case", label: "Case", summary: "The enclosure protects the power electronics. The separate battery compartment is accessible from the front.", specs: [["Size (W × H × D)", "100 × 265 × 370 mm"]], fastener: "Case screws. Leave the housing closed.", caution: upsCaution, steps: [] },
    partFact("cover", "Front battery compartment cover", "Battery cover", "The cover slides after its retaining screw is removed from the bottom of the cabinet.", "One bottom retaining screw.", [], [], upsCaution),
    {
      id: "battery", name: "RBP0016 battery cartridge", label: "RBP0016 cartridge", summary: "One replaceable cartridge contains two sealed lead-acid batteries. The keyed red and black harness is shown schematically.",
      specs: [["Model", "RBP0016"], ["Output", "24 V DC"], ["Chemistry", "Sealed lead-acid"], ["Size (L × W × H)", "199 × 65 × 151 mm"]],
      fastener: "Battery compartment retaining screw and a keyed battery connector.",
      caution: `${upsCaution} CyberPower calls for battery service under the supervision of someone familiar with battery safety.`,
      steps: [
        "Turn off and unplug the equipment connected to the UPS.",
        "Turn off the UPS, unplug it from the wall, and lay it on its side.",
        "Remove the retaining screw on the bottom and slide off the battery compartment cover.",
        "Support the cartridge as you slide it out, then disconnect its wire bundle at the connector.",
      ],
    },
    { id: "outlets", name: "Schuko outlet panel", label: "Rear outlets", summary: "All six Schuko outlets have battery backup and surge protection on this EU model. Orbit to the rear to see them.", specs: [["Outlets", "6× Schuko"]], fastener: "Part of the rear panel. Service personnel only.", caution: upsCaution, steps: [] },
    { id: "fasteners", name: "Battery cover retaining screw", label: "Retaining screw", summary: "The retaining screw is on the bottom of the cabinet.", specs: [], fastener: "One screw secures the battery cover.", caution: upsCaution, steps: [] },
  ],
};

const switchCaution = "Unplug the 12 V adapter before opening. There are no user-serviceable parts inside.";
const switchOpen = ["Power down and unplug the 12 V adapter and network cables.", "Remove the case screws and lift the lid."];
const switchInternals = {
  intro: "Two heatsinks cool the switch controller and Ethernet PHY without a fan. The copper ports and SFP+ cage stay on the front edge of the board. The 12 V barrel jack is on the rear edge.",
  caution: switchCaution,
  parts: [
    { id: "case", name: "Metal chassis", label: "Case", summary: "The vented enclosure provides passive airflow around the board.", specs: [["Size (L × W × H)", "160 × 90 × 35 mm"]], fastener: "Case screws.", caution: switchCaution, steps: switchOpen },
    { id: "lid", name: "Formed metal lid", label: "Vented lid", summary: "The lid closes the enclosure over the heatsinks and board.", specs: [], fastener: "Case screws.", caution: switchCaution, steps: switchOpen },
    { id: "board", name: "Switch mainboard", label: "Mainboard", summary: "The PCB carries the switch silicon, heat sinks, and wired interfaces.", specs: [["Switching capacity", "60 Gbps"]], fastener: "Board screws.", caution: switchCaution, steps: [] },
    { id: "controller", name: "Switch controller", label: "Switch controller", summary: "The controller handles frame forwarding. Published reviews identify different chip revisions.", specs: [], fastener: "Soldered to the mainboard.", caution: switchCaution, steps: [] },
    { id: "phy", name: "Ethernet PHY", label: "Ethernet PHY", summary: "The PHY handles copper Ethernet signalling.", specs: [], fastener: "Soldered to the mainboard.", caution: switchCaution, steps: [] },
    { id: "heatsinks", name: "Passive heatsinks", label: "Heatsinks", summary: "The two finned heatsinks dissipate heat from the switch silicon.", specs: [["Cooling", "Fanless"]], fastener: "Thermal interface to the chip packages.", caution: switchCaution, steps: [] },
    { id: "power", name: "12 V DC barrel jack", label: "12 V DC input", summary: "The barrel jack at the rear edge supplies the switch.", specs: [["Input", "12 V DC"]], fastener: "Soldered to the mainboard.", caution: switchCaution, steps: [] },
    { id: "rj45", name: "RJ45 port bank", label: "8 × 2.5 GbE", summary: "Eight copper ports connect the worker nodes, router and NAS.", specs: [["Ports", "8× 2.5GBASE-T"]], fastener: "Soldered to the mainboard.", caution: switchCaution, steps: [] },
    { id: "sfp", name: "SFP+ cage", label: "10 GbE SFP+", summary: "The metal cage accepts the switch’s 10 GbE uplink module.", specs: [["Ports", "1× 10G SFP+"]], fastener: "Board-mounted cage.", caution: switchCaution, steps: [] },
  ],
};

function sbcInternals({ key, board, size, soc, memory, emmc, wifi, active }) {
  const caution = "Unplug the USB-C supply and any other power leads before handling the board. Use ESD protection and handle the board by its edges.";
  const powerDown = "Shut down and disconnect the USB-C power supply and all peripherals.";
  const unmount = [powerDown, "Remove the standoffs securing the board to the rack mount.", "Lift the board by its edges."];
  const boardPart = (id, name, label, summary, fastener = "Soldered to the board.") => ({ id, name, label, summary, specs: [], fastener, steps: [], caution });
  return {
    key,
    intro: `The ${board} sits on brass standoffs above its acrylic mount. Soldered packages and connectors stay on the board in the diagram.${active ? " The black rack fan mounts below the upper acrylic, above the passive heatsink." : " Cooling is passive."}`,
    caution,
    parts: [
      { id: "board", name: `${board} board`, label: "Board", summary: "The single board carries compute, memory, storage and network interfaces.", specs: [["PCB size", size]], fastener: "Standoffs on the rack mount.", steps: unmount, caution },
      boardPart("soc", soc, soc.replace("Rockchip ", ""), "The system-on-chip integrates the CPU and GPU."),
      boardPart("ram", memory, "Memory", "The LPDDR packages are permanently mounted next to the processor."),
      boardPart("emmc", active ? "Onboard eMMC and microSD" : "microSD and optional eMMC", active ? "eMMC and microSD" : "microSD / optional eMMC", emmc,
        active ? "The eMMC and microSD socket are soldered to the board." : "The microSD socket is soldered. The eMMC footprint is shown unpopulated."),
      boardPart("wifi", "Wi-Fi and Bluetooth module", "Wi-Fi / BT", wifi),
      partFact("heatsink", "Passive heatsink", "Passive heatsink", "The passive heatsink draws heat away from the processor.", "Thermal interface on the SoC.", [], [], caution),
      boardPart("gpio", "26-pin expansion header", "26-pin GPIO", "Two rows of pins expose GPIO and serial interfaces."),
      boardPart("ports", "Ethernet and USB-A ports", active ? "RJ45 and USB" : "Ethernet and USB", "The short edge carries the Ethernet jack, a stacked USB pair and a separate USB-A port."),
      boardPart("power", "USB-C power input", "USB-C power", active ? "This USB-C connector supplies power. The separate USB-C connector carries data." : "This USB-C connector accepts power and also supports data. The board also has a DC barrel input."),
      boardPart("video", "Other edge and ribbon connectors", "Other ports", active ? "The long edge carries analogue audio, HDMI, a data USB-C port and flat ribbon connectors." : "The board has HDMI, analogue audio, a DC barrel jack, ribbon connectors and a 24-pin expansion header."),
      { id: "fasteners", name: "Acrylic base and standoffs", label: "Acrylic base", summary: "The brass standoffs keep the board clear of the rack mounting plate.", specs: [], fastener: "Threaded standoffs.", steps: unmount, caution },
      ...(active ? [partFact("fan", "Rack fan and upper acrylic", "Rack fan", "The fan mounts underneath the acrylic plate, above the separate passive heatsink.", "Mounted to the acrylic rack plate.", [], [], caution)] : []),
    ],
  };
}

const orangePi5bInternals = sbcInternals({
  key: "orpi5b", board: "OrangePi 5B", size: "100 × 62 mm", soc: "Rockchip RK3588S", memory: "16 GB LPDDR4/4X",
  emmc: "Built-in eMMC provides boot storage. The 5B has no onboard M.2 M-key socket.",
  wifi: "The onboard module provides Wi-Fi 6 and Bluetooth 5.3. The module itself does not unclip.", active: true,
});

const orangePi4Internals = sbcInternals({
  key: "orpi4", board: "OrangePi 4 LTS", size: "91 × 56 mm", soc: "Rockchip RK3399", memory: "4 GB LPDDR4",
  emmc: "The eMMC variant comes with a soldered 16 GB chip. Other variants leave this position empty.",
  wifi: "The UWE5622 module provides dual-band Wi-Fi and Bluetooth 5.0.", active: false,
});

export const DEVICES = [
  {
    id: "chuwiaubox",
    name: "CHUWI AuBox 8745HS",
    shortName: "CHUWI AuBox",
    role: "Heavy AMD64 worker",
    slot: "Top shelf",
    kind: "mini-pc",
    summary:
      "The compute workhorse. It runs the Spark and Trino work that would overwhelm the ARM boards, and it is the tallest machine in the rack.",
    specs: [
      ["CPU", "AMD Ryzen 7 8745HS, 8 cores, 16 threads, up to 4.9 GHz"],
      ["GPU", "AMD Radeon 780M, RDNA 3"],
      ["RAM", "48 GB DDR5, 2× SO-DIMM slots, 64 GB maximum"],
      ["Storage", "2× M.2 2280 PCIe 4.0 slots"],
      ["Network", "2× 2.5 GbE"],
      ["Power", "19 V, 120 W adapter"],
      ["Size", "154 × 152 × 45 mm, about 740 g"],
    ],
    sources: [
      {
        label: "CHUWI AuBox specifications and port layout",
        url: "https://www.chuwi.com/product/items/chuwi-aubox-8745/specs.html",
      },
      {
        label: "Tao of Mac teardown",
        url: "https://taoofmac.com/space/reviews/2025/09/11/1230",
      },
      {
        label: "ChinaMobileMag teardown",
        url: "https://www.chinamobilemag.de/test/chuwi-aubox-8745hs.html#blick-ins-innere-teardown",
      },
    ],
    internals: {
      intro: "Four screws through the rubber feet secure the black base to the silver shell. The DDR5, M.2 and Wi-Fi sockets face the shell. The CPU cold plate, left-side radiator, fan and CMOS cell sit underneath the board.",
      parts: [
        partFact("case", "Aluminium unibody", "Aluminium shell", "The silver top and sides form the unibody above the black base. The front carries the AMD badge and power button.", "The black base closes the shell.", [["Footprint", "154 × 152 mm"]]),
        partFact("base", "Black bottom plate", "Base and intake", "The bottom plate has four rubber feet, VESA holes and a central hexagonal intake.", "Four screws, one through each rubber foot.", [], [
          "Shut down and unplug the external adapter.",
          "Turn the unit over and remove the four screws through the holes in the rubber feet.",
          "Separate the aluminium shell from the black base.",
        ]),
        partFact("board", "Mainboard", "Mainboard", "Two DDR5 slots, two M.2 2280 sockets and the WLAN card face the top shell. The cooling system and CMOS cell sit below.", "Four board screws. The two antennas are in the base.", [], [
          "Separate the aluminium shell from the black base.",
          "Remove the Wi-Fi card or disconnect its antenna leads.",
          "Remove the four board screws and lift the board out of the base.",
        ]),
        partFact("cpu", "Ryzen 7 8745HS", "CPU", "Eight Zen 4 cores and Radeon 780M graphics share the soldered processor package on the underside of the board.", "Soldered underneath the cold plate.", [["Cores", "8 cores, 16 threads"], ["Boost", "Up to 4.9 GHz"]]),
        partFact("heatsink", "Heatpipes and radiator", "Heatpipes and radiator", "Three flat pipes take heat from the CPU cold plate to the left-edge fin stack.", "The cold plate contacts the processor package.", [["Heatpipes", "3"], ["Exhaust", "Left edge"]]),
        partFact("fan", "Intake fan", "Intake fan", "The fan draws air through the hexagonal intake and directs it through the radiator.", "In the cooling duct below the board."),
        partFact("ram", "DDR5 SO-DIMMs", "DDR5 memory", "Two SO-DIMMs give this machine 48 GB combined.", "SO-DIMM socket latches.", [["Slots", "2"], ["Installed", "48 GB"]]),
        partFact("nvme", "M.2 NVMe SSD", "NVMe", "The mainboard has two M.2 2280 sockets. The diagram shows one drive and the second socket empty.", "M.2 socket and a screw at the end of the module.", [["Slots", "2"], ["Form factor", "M.2 2280"]]),
        partFact("wifi", "Wi-Fi 6 card", "Wi-Fi", "The RTL8852BE WLAN card sits in its own M.2 2230 socket.", "M.2 socket, mounting screw and antenna leads.", [["Module", "Realtek RTL8852BE"]]),
        partFact("cmos", "CMOS battery", "CMOS", "The CMOS coin cell sits on the underside of the mainboard.", "Mounting details are unverified.", [["Location", "Underside of the mainboard"]]),
      ],
    },
  },
  {
    id: "hsw",
    name: "HORACO HC-SWTGW218AS",
    shortName: "HORACO switch",
    role: "Cluster network fabric",
    slot: "Network shelf",
    kind: "switch",
    summary:
      "Eight 2.5GBASE-T ports and one 10G SFP+ cage. VLANs keep cluster traffic off the home LAN.",
    specs: [
      ["Ports", "8× 2.5GBASE-T RJ45"],
      ["Uplink", "1× 10G SFP+"],
      ["Management", "Managed, 802.1Q VLANs"],
      ["Switching", "60 Gbps"],
      ["Power", "12 V DC"],
      ["Cooling", "Fanless"],
      ["Size", "160 × 90 × 35 mm"],
    ],
    sources: [
      { label: "HORACO product page", url: "https://www.horaconetworks.com/products/horaco-hc-swtgw218as" },
      { label: "HORACO web manuals", url: "https://www.horaconetworks.com/pages/web-manuals-for-horaco-products" },
      { label: "ServeTheHome board photos", url: "https://www.servethehome.com/horaco-8-port-2-5gbe-and-1-port-10gbe-sub-100-switch-review/" },
    ],
    internals: switchInternals,
  },
  {
    id: "orpi4",
    name: "OrangePi 4 LTS",
    shortName: "OrangePi 4 LTS",
    role: "K3s control plane",
    slot: "SBC shelf, right side",
    kind: "sbc",
    summary:
      "The control plane is deliberately small. etcd, the API server and a few controllers fit in 4 GB, and the board does not compete with workloads for memory.",
    specs: [
      ["SoC", "Rockchip RK3399, 2× Cortex-A72 + 4× Cortex-A53"],
      ["RAM", "4 GB LPDDR4"],
      ["Storage", "microSD and optional eMMC"],
      ["Network", "1× Gigabit Ethernet"],
      ["Role", "K3s server, etcd, API server"],
      ["Power", "USB-C"],
    ],
    sources: [
      {
        label: "OrangePi 4 LTS",
        url: "http://www.orangepi.org/html/hardWare/computerAndMicrocontrollers/details/Orange-Pi-4-LTS.html",
      },
      { label: "OrangePi 4 LTS wiki", url: "http://www.orangepi.org/orangepiwiki/index.php/Orange_Pi_4_LTS" },
    ],
    internals: orangePi4Internals,
  },
  {
    id: "orpi5b-1",
    name: "OrangePi 5B #1",
    shortName: "OrangePi 5B #1",
    role: "ARM64 worker",
    slot: "SBC shelf",
    kind: "sbc",
    summary:
      "One of three RK3588S workers. They carry lightweight services, multi-arch builds and the Longhorn replicas that do not need x86.",
    specs: orangePi5bSpecs,
    sources: orangePi5bSources,
    internals: orangePi5bInternals,
  },
  {
    id: "orpi5b-2",
    name: "OrangePi 5B #2",
    shortName: "OrangePi 5B #2",
    role: "ARM64 worker",
    slot: "SBC shelf",
    kind: "sbc",
    summary:
      "One of three RK3588S workers. They carry lightweight services, multi-arch builds and the Longhorn replicas that do not need x86.",
    specs: orangePi5bSpecs,
    sources: orangePi5bSources,
    internals: orangePi5bInternals,
  },
  {
    id: "orpi5b-3",
    name: "OrangePi 5B #3",
    shortName: "OrangePi 5B #3",
    role: "ARM64 worker",
    slot: "SBC shelf",
    kind: "sbc",
    summary:
      "One of three RK3588S workers. They carry lightweight services, multi-arch builds and the Longhorn replicas that do not need x86.",
    specs: orangePi5bSpecs,
    sources: orangePi5bSources,
    internals: orangePi5bInternals,
  },
  {
    id: "cwwk",
    name: "CWWK X86-P5 Pocket NAS",
    shortName: "CWWK NAS",
    role: "NAS and AMD64 worker",
    slot: "Storage shelf",
    kind: "nas",
    summary:
      "An Intel N305 board inside a compact NAS build. It serves NFS and Garage object storage, and it still joins the cluster as an x86 worker.",
    specs: [
      ["CPU", "Intel Core i3-N305, 8 cores, 8 threads, up to 3.8 GHz"],
      ["RAM", "16 GB DDR5 SO-DIMM"],
      ["Storage", "128 GB NVMe boot SSD and 3 × 1 TB NVMe SSDs in RAID."],
      ["Network", "2× 2.5 GbE Intel i226-V"],
      ["Services", "NFS, Garage S3, NUT shutdown target"],
      ["Power", "12 V adapter fed by the rear splitter"],
    ],
    sources: [
      {
        label: "CWWK X86-P5 Pocket NAS",
        url: "https://cwwk.com/products/cwwk-mini-pc-nas-core-i3-n305-n100-n200-4x-m-2-nvme-micro-pc-with-2x-i226-v-2-5gbe-lan-ddr5-mini-desktop-computer-with-16gb-ram-512gb-ssd-usb3-2-support-dual-4k-display-wifi7-bt5-4-expand",
      },
      {
        label: "CWWK four-socket NVMe expansion board",
        url: "https://cwwk.com/products/cwwk-x86-p5-p6-pocket-nas-dedicated-4-nvme-expansion-board",
      },
      {
        label: "Pocket NAS photos and specifications",
        url: "https://liliputing.com/cwwk-x86-p5-pocket-nas-is-a-cheap-tiny-mini-pc-with-dual-2-5-gbe-lan-ports-and-up-four-m-2-2280-slots/",
      },
    ],
    internals: {
      intro: "The Pocket NAS has a 128 GB NVMe boot SSD and 3 × 1 TB NVMe SSDs in RAID. The four M.2 cards sit in one row under the finned lid and blue top fan. The installed riser revision and exact boot-slot position are unconfirmed; the connector and slot assignment are schematic.",
      parts: [
        partFact("case", "Aluminium enclosure and base", "Enclosure", "The front ports and power button sit in the aluminium enclosure. The base contacts the cooling side of the mainboard.", "The finned cover closes the enclosure."),
        partFact("board", "CWWK N305 mainboard", "Mainboard", "The mainboard carries the N305, the DDR5 socket and the connection to the NVMe expansion board.", "Mounted in the aluminium enclosure.", [["CPU", "Intel Core i3-N305"], ["Network", "2 × 2.5 GbE"]]),
        partFact("cpu", "Intel Core i3-N305", "CPU", "The N305 is soldered to the cooling side of the mainboard.", "Soldered against the thermal contact.", [["Cores", "8 cores, 8 threads"], ["Boost", "Up to 3.8 GHz"]]),
        partFact("ram", "DDR5 SO-DIMM", "RAM", "One slot holds the installed 16 GB DDR5 module.", "SO-DIMM socket latches.", [["Slots", "1"], ["Installed", "16 GB"]]),
        partFact("riser", "NVMe expansion board (schematic)", "NVMe expansion board", "Four M.2 2280 sockets sit on the expansion board. The connector arrangement is schematic because the installed revision is unverified.", "Connects to the mainboard below it.", [["Sockets", "4 × M.2 2280"]]),
        partFact("nvme", "128 GB boot SSD", "128 GB boot SSD", "The boot drive holds the operating system and metadata. The slot assignment shown here is schematic.", "M.2 socket and drive-end screw.", [["Capacity", "128 GB"], ["Form factor", "M.2 2280"]]),
        partFact("raid", "3 × 1 TB RAID SSDs", "3 × 1 TB RAID SSDs", "Three NVMe SSDs form the RAID array for bulk storage.", "Each module sits in an M.2 socket with a drive-end screw.", [["Drives", "3 × 1 TB"], ["Form factor", "M.2 2280"], ["Layout", "RAID"]]),
        partFact("lid", "Finned cover and thermal pads", "Finned cover", "The full-width black fins sit above thermal pads over the drive row.", "Sits above the M.2 modules."),
        partFact("fan", "Blue top fan", "Top fan", "The rack photo shows the blue square fan above the finned cover.", "Mounted over the lid."),
      ],
    },
  },
  {
    id: "usb-psu",
    name: "160 W GaN USB power supply",
    shortName: "GaN USB supply",
    role: "OrangePi and switch power",
    slot: "Storage shelf",
    kind: "psu",
    summary:
      "The front power strip supplies AC to the black six-port GaN supply beside the NAS. Its USB outputs power all four OrangePi boards and the HORACO switch. The port assignments and the transition to the switch’s 12 V barrel input are schematic.",
    specs: [
      ["Rated power", "160 W"],
      ["AC feed", "Front power strip"],
      ["Outputs", "3× USB-C, 3× USB-A"],
      ["Display", "Two-line readout"],
    ],
    sources: [],
    internals: null,
  },
  {
    id: "psu",
    name: "Lenovo Legion charger",
    shortName: "Lenovo Legion charger",
    role: "230 W laptop power adapter",
    slot: "Top of the rack",
    kind: "psu",
    summary:
      "The 230 W adapter sits on the roof. Its DC lead runs down the right side to the laptop’s Slim Tip input, and its AC lead drops to the rear splitter.",
    specs: [
      ["Model", "GX20Z46307"],
      ["Output", "230 W (20 V DC, 11.5 A)"],
      ["Connector", "Lenovo Slim Tip"],
      ["Size", "160 × 87 × 25.4 mm"],
    ],
    sources: [{ label: "Lenovo Legion Slim 230 W adapter", url: "https://www.lenovo.com/ca/en/p/accessories-and-software/chargers-and-batteries/chargers/gx20z46307" }],
    internals: null,
  },
  {
    id: "pdu",
    name: "Rack power strip",
    shortName: "Power strip",
    role: "Rack power distribution",
    slot: "Bottom of the rack",
    kind: "pdu",
    summary:
      "The front strip takes AC from the rear splitter. It feeds the GaN USB supply beside the NAS. The diagram traces that confirmed connection; the GaN socket position is schematic.",
    specs: [
      ["Switch", "Illuminated master switch"],
      ["Mount", "Bottom of the rack"],
      ["AC input", "Rear power splitter"],
      ["Confirmed load", "160 W GaN USB supply"],
    ],
    sources: [],
    internals: null,
  },
  {
    id: "ups",
    name: "CyberPower CP1500EPFCLCD",
    shortName: "CyberPower UPS",
    role: "Power protection",
    slot: "Beside the rack",
    kind: "ups",
    summary:
      "A battery-backed outlet feeds the rear splitter. The NAS monitors the UPS over a separate USB connection and uses NUT for coordinated shutdown.",
    specs: [
      ["Type", "Line-interactive tower UPS"],
      ["Capacity", "1500 VA / 900 W"],
      ["Outlets", "6× Schuko"],
      ["Battery", "1× RBP0016 cartridge"],
      ["Size (W × H × D)", "100 × 265 × 370 mm"],
      ["Monitoring", "USB, NUT"],
      ["Cluster link", "Shutdown signal to the NAS"],
      ["Metrics", "Prometheus exporter into Grafana"],
      ["Placement", "Shelf beside the rack"],
    ],
    sources: [
      { label: "CyberPower product page", url: "https://www.cyberpower.com/eu/en/product/sku/cp1500epfclcd" },
      { label: "CyberPower EU datasheet", url: "https://www.cyberpower.com/eu/en/File/GetCyberpowerFileByDocId/DS-18080023-01" },
      { label: "CyberPower user manual", url: "https://www.cyberpower.com/eu/en/File/GetCyberpowerFileByDocId/UM-18090003-01" },
      { label: "RBP0016 battery cartridge", url: "https://www.cyberpower.com/eu/en/product/sku/rbp0016" },
    ],
    internals: upsInternals,
  },
  {
    id: "rear-splitter",
    name: "Rear power splitter",
    shortName: "Rear power splitter",
    role: "UPS-backed power distribution",
    slot: "Behind the rack",
    kind: "pdu",
    summary:
      "The UPS feeds the rear splitter. Four sockets are occupied by the CHUWI, Lenovo Legion and NAS adapters and the front power strip. The remaining sockets are unused. The strip shape, socket layout and cable paths are schematic.",
    specs: [
      ["Input", "CyberPower battery-backed Schuko outlet"],
      ["Connected adapters", "CHUWI AuBox, Lenovo Legion and CWWK NAS"],
      ["Other connected load", "Front power strip"],
    ],
    sources: [],
    internals: null,
  },
  {
    id: "chuwi-psu",
    name: "CHUWI AuBox power adapter",
    shortName: "CHUWI adapter",
    role: "120 W mini-PC power adapter",
    slot: "Behind the rack",
    kind: "psu",
    summary:
      "The adapter takes AC from the rear splitter through an IEC C5 cloverleaf lead. Its fixed DC lead plugs into the leftmost connector when you face the AuBox’s rear panel.",
    specs: [
      ["Output", "120 W (19 V DC, 6.32 A)"],
      ["AC connector", "IEC C5 cloverleaf"],
      ["DC connector", "Fixed barrel lead"],
    ],
    sources: [],
    internals: null,
  },
  {
    id: "nas-psu",
    name: "NAS 12 V adapter (schematic)",
    shortName: "NAS 12 V adapter",
    role: "CWWK Pocket NAS power adapter",
    slot: "Behind the rack (schematic)",
    kind: "psu",
    summary: "The adapter takes AC from the rear splitter and supplies 12 V DC to the NAS barrel input. Its shape and mounting position are schematic.",
    specs: [["AC input", "Rear power splitter"], ["DC output", "12 V to the CWWK Pocket NAS"]],
    sources: [],
    internals: null,
  },
  {
    id: "legion",
    name: "Lenovo Legion 5 15ACH6H",
    shortName: "Lenovo Legion",
    role: "GPU worker and local inference",
    slot: "Beside the rack",
    kind: "laptop",
    summary:
      "The RTX 3060 laptop GPU serves qwen3.5:4b to the agents through Ollama. It sits beside the rack because a 15-inch laptop does not belong on a 10-inch shelf.",
    specs: [
      ["Model", "Legion 5 15ACH6H, machine type 82JU"],
      ["CPU", "AMD Ryzen 5 5600H, 6 cores, 12 threads"],
      ["GPU", "NVIDIA GeForce RTX 3060 Laptop, 6 GB GDDR6"],
      ["RAM", "24 GB DDR4-3200, 2× SO-DIMM slots"],
      ["Storage", "2× M.2 NVMe slots"],
      ["Network", "1 GbE built-in"],
      ["Role", "Ollama, qwen3.5:4b, one request at a time"],
    ],
    sources: [
      {
        label: "Lenovo Legion 5 15ACH6H specifications",
        url: "https://psref.lenovo.com/syspool/Sys/PDF/Legion/Legion_5_15ACH6H/Legion_5_15ACH6H_Spec.html",
      },
      {
        label: "Lenovo Legion 5 hardware maintenance manual",
        url: "https://download.lenovo.com/Consumer/mobiles_pub/legion_5_15_17_6_hmm.pdf",
      },
      {
        label: "LaptopMedia disassembly",
        url: "https://laptopmedia.com/highlights/inside-lenovo-legion-5-15-amd-2021-disassembly-and-upgrade-options/",
      },
      {
        label: "iFixit back cover guide",
        url: "https://www.ifixit.com/Guide/Lenovo+Legion+5+15ACH6H+Back+Cover+Replacement/153524",
      },
    ],
    internals: {
      intro:
        "The bottom cover comes off with ten screws. Disconnect the battery before touching anything else. The CPU and GPU share one thermal module with two fans and three heatpipes.",
      parts: [
        {
          id: "display",
          name: "LCD module",
          label: "LCD",
          summary:
            "The 15.6-inch panel and lid. It is a separate assembly, not part of the lower chassis.",
          specs: [
            ["Panel", "15.6-inch, 1920 × 1080"],
            ["Assembly", "Lid, bezel, panel and antenna cables"],
            ["Fasteners", "6× hinge screws, one display cable"],
          ],
          fastener: "Six hinge screws and the display cable connector.",
          steps: [
            "Remove the lower case and disconnect the battery.",
            "Remove the strip cover and the hinge screws.",
            "Disconnect the display cable and the two antenna leads.",
            "Lift the lid away. Ask a second person to hold the panel.",
          ],
          caution:
            "The antenna cables run through the left hinge. Do not pull the lid before they are free.",
        },
        partFact("hinge", "Rear hinge strip", "Hinge strip", "The strip spans the rear deck behind the LCD hinges.", "Secured to the rear deck. See the Lenovo maintenance manual."),
        {
          id: "upper",
          name: "Keyboard deck",
          label: "Keyboard deck",
          summary:
            "The keyboard deck, touchpad, power button and antenna cables. It sits above the system board.",
          specs: [
            ["Keyboard", "6-row Legion keyboard with numpad"],
            ["Touchpad", "Windows Precision touchpad"],
            ["Fasteners", "6× M2 × 6.0 mm, 2× M2.5 × 7 mm, 3× M2 × 4.5 mm"],
            ["Cables", "Keyboard, touchpad, power button, antenna"],
          ],
          fastener:
            "Eleven screws across the strip cover and upper case, plus four cables.",
          steps: [
            "Remove the lower case, battery and both SSD plates.",
            "Remove the strip cover screws and lift the cover.",
            "Disconnect the keyboard, touchpad and power-button cables.",
            "Free the antenna cables and lift the upper case.",
          ],
          caution:
            "The keyboard cable is short. Open the connector latch before pulling the ribbon.",
        },
        {
          id: "case",
          name: "Bottom cover",
          label: "Bottom cover",
          summary:
            "The bottom panel clips around the frame and carries the vent grilles. Ten screws hold it, and the clips do the rest.",
          specs: [
            ["Fasteners", "10× Phillips PH1"],
            ["Long screws", "6× M2 × 11.5 mm"],
            ["Short screws", "4× M2 × 4 mm"],
            ["Clips", "Front edge and side vents"],
          ],
          fastener: "6× M2 × 11.5 mm and 4× M2 × 4 mm Phillips screws.",
          steps: [
            "Shut down and unplug the AC adapter.",
            "Place the laptop upside down and remove the ten screws.",
            "Start at the lower right corner with a plastic pick. Release the front clips, then the side vent clips.",
            "Lift the lower case away.",
          ],
          caution:
            "Do not use a metal tool on the clips. The plastic vents crack before the clips release.",
        },
        {
          id: "battery",
          name: "Battery pack",
          label: "Battery",
          summary:
            "The 60 or 80 Wh pack sits across the front of the chassis. It is the first thing to disconnect after the cover comes off.",
          specs: [
            ["Capacity", "60 Wh or 80 Wh, depending on the SKU"],
            ["Fasteners", "6× M2 × 4.5 mm screws"],
            ["Connector", "One board connector"],
          ],
          fastener: "6× M2 × 4.5 mm screws and one board connector.",
          steps: [
            "Remove the lower case.",
            "Disconnect the battery cable from the system board with your fingernails, not by pulling the wire.",
            "Remove the right SSD plate and the six battery screws.",
            "Lift the battery out. Refit the battery sponge with the new pack.",
          ],
          caution:
            "Disconnect the battery before removing any other component. The board stays partly live otherwise.",
        },
        {
          id: "ram",
          name: "DDR4 SO-DIMM",
          label: "RAM",
          summary:
            "Two SO-DIMM slots under a metal shield. This machine runs 24 GB, which is enough to leave the GPU its own memory.",
          specs: [
            ["Type", "DDR4-3200 SO-DIMM"],
            ["Slots", "2"],
            ["Installed", "24 GB"],
            ["Maximum", "64 GB"],
            ["Fasteners", "Memory shield, 2 latches per slot"],
          ],
          fastener: "Metal memory shield and two latches per slot.",
          steps: [
            "Remove the lower case and disconnect the battery.",
            "Lift the memory module shielding.",
            "Release both latches at the same time and pull the module out at an angle.",
          ],
          caution: "The shield is part of the thermal path. Refit it before closing the case.",
        },
        partFact("ram-shield", "Memory shield", "Memory shield", "A separate metal shield covers both DDR4 SO-DIMMs.", "Clips to the mount around the memory slots."),
        {
          id: "ssd",
          name: "M.2 NVMe SSD",
          label: "NVMe",
          summary:
            "Two M.2 slots sit under separate thermal plates. The diagram leaves the second slot empty because its population is unconfirmed.",
          specs: [
            ["Form factor", "M.2 2280"],
            ["Slots", "2"],
            ["Fasteners", "3× PH00 shield screws, 1× M2 × 2.7 mm drive screw"],
          ],
          fastener: "3× PH00 5.1 mm shield screws and 1× 2.7 mm drive screw per side.",
          steps: [
            "Remove the lower case and disconnect the battery.",
            "Remove the three shield screws and lift the SSD plate.",
            "Remove the drive screw at the tail of the SSD. The drive springs up at about 30 degrees.",
            "Slide the drive out of the slot.",
          ],
          caution:
            "Keep the thermal pad on the plate. A drive with its own tall heatsink will not fit under the cover.",
        },
        partFact("ssd-plates", "M.2 thermal plates", "M.2 thermal plates", "Separate metal plates and pads cover the two M.2 locations. The left plate also covers the WLAN card.", "Screwed to the lower chassis around the M.2 sockets."),
        {
          id: "thermal",
          name: "Cooling assembly",
          label: "Cooling assembly",
          summary:
            "Two enclosed blowers, three connected heatpipes and four exhaust fin stacks cool the CPU and GPU together. Lenovo removes the thermal module as an assembly.",
          specs: [
            ["Fans", "2× blower fans"],
            ["Heatpipes", "3× copper heatpipes"],
            ["Fasteners", "4× screws and 6× captive spring screws"],
            ["Screw sizes", "2× M2 × 4.5 mm, 2× M2.5 × 7 mm"],
          ],
          fastener: "4× screws and 6× captive spring screws.",
          steps: [
            "Remove the bottom cover, disconnect the battery, and remove both SSD plates.",
            "Disconnect both fan cables from the system board.",
            "Remove the four screws around the module.",
            "Loosen the six captive spring screws in the numbered order, then lift the module.",
          ],
          caution:
            "Clean the old paste and replace the VRAM thermal pads. Reusing pads causes hot spots under load.",
        },
        {
          id: "cpu",
          name: "Ryzen 5 5600H",
          label: "CPU",
          summary:
            "Six Zen 3 cores at 45 W. It shares the thermal module with the GPU, so a repaste covers both dies.",
          specs: [
            ["Cores", "6 cores, 12 threads"],
            ["Boost", "Up to 4.2 GHz"],
            ["TDP", "45 W"],
            ["Package", "Soldered"],
          ],
          fastener: "Soldered under the shared cold plate.",
          steps: [],
          caution: "The CPU stays soldered to the system board.",
        },
        {
          id: "gpu",
          name: "RTX 3060 Laptop GPU",
          label: "GPU",
          summary:
            "The 6 GB mobile RTX 3060 runs the local model through Ollama. It has its own cold plate on the shared thermal module.",
          specs: [
            ["Model", "NVIDIA GeForce RTX 3060 Laptop"],
            ["Memory", "6 GB GDDR6"],
            ["Architecture", "Ampere"],
            ["Package", "Soldered"],
          ],
          fastener: "Soldered under the shared cold plate.",
          steps: [],
          caution:
            "The GPU shares heatpipes with the CPU. A dry CPU paste job will also raise GPU temperatures.",
        },
        {
          id: "wifi",
          name: "Wi-Fi 6 card",
          label: "Wi-Fi",
          summary: "An M.2 2230 card under the left SSD plate. Two antenna leads run around the screen hinge.",
          specs: [
            ["Form factor", "M.2 2230"],
            ["Wireless", "Wi-Fi 6 and Bluetooth"],
            ["Fasteners", "1× M2 × 2 mm screw, 2× antenna leads"],
          ],
          fastener: "1× M2 × 2 mm screw and two antenna leads.",
          steps: [
            "Remove the lower case and disconnect the battery.",
            "Remove the left SSD plate.",
            "Detach the main and auxiliary antenna leads.",
            "Remove the screw and pull the card out of the slot.",
          ],
          caution: "The antenna connectors are fragile. Use a plastic spudger, not a metal pick.",
        },
        {
          id: "cmos",
          name: "CMOS battery",
          label: "CMOS",
          summary: "A coin cell with a short cable to the system board.",
          specs: [
            ["Type", "CR2032 with a cable"],
            ["Location", "Right side, under the right SSD plate"],
          ],
          fastener: "One cable connector.",
          steps: [
            "Remove the lower case and disconnect the battery.",
            "Remove the right SSD plate.",
            "Unplug the CMOS battery connector and lift the cell out.",
          ],
          caution: "Check the connector orientation before refitting the new cell.",
        },
        {
          id: "speakers",
          name: "Speakers",
          label: "Speakers",
          summary: "Two speakers sit at the front corners. The cable runs under the battery and the keyboard cable.",
          specs: [
            ["Count", "2"],
            ["Location", "Front left and right"],
            ["Fasteners", "Cable guide and one connector"],
          ],
          fastener: "One connector and a cable guide.",
          steps: [
            "Remove the lower case, battery and left SSD.",
            "Disconnect the keyboard cable.",
            "Disconnect the speaker cable and release it from the guide.",
            "Lift both speakers out.",
          ],
          caution: "Do not pull the speaker cable through the guide. Release the clip first.",
        },
        {
          id: "io",
          name: "I/O board",
          label: "I/O board",
          summary:
            "A small I/O daughterboard with the side USB port and a ribbon to the system board.",
          specs: [
            ["Port", "Side USB-A"],
            ["Cable", "I/O board cable to the system board"],
            ["Fasteners", "2× M2 × 4.5 mm"],
          ],
          fastener: "Two M2 screws and the I/O board cable.",
          steps: [
            "Remove the lower case and battery.",
            "Disconnect the I/O board cable.",
            "Remove the two screws and lift the board.",
          ],
          caution:
            "The I/O cable folds under the hinge. Note its route before removing it.",
        },
        {
          id: "dc",
          name: "DC-in bracket",
          label: "DC-in",
          summary:
            "The bracket supports the rectangular Lenovo Slim Tip power jack at the rear edge.",
          specs: [
            ["Fasteners", "2× M2 × 6.0 mm"],
            ["Cable", "DC-in cable to the system board"],
          ],
          fastener: "Two M2 × 6.0 mm screws and the DC-in cable.",
          steps: [
            "Remove the lower case and disconnect the battery.",
            "Remove the two screws and lift the bracket.",
            "Disconnect the DC-in cable.",
          ],
          caution:
            "The jack is a press fit in the bracket. Do not pull it by the cable.",
        },
        {
          id: "board",
          name: "System board",
          label: "System board",
          summary:
            "The board carries the soldered CPU and GPU, both SO-DIMM slots, both M.2 slots and the I/O board cable.",
          specs: [
            ["Fasteners", "5× screws"],
            ["Screw sizes", "4× M2 × 4.5 mm, 1× M2 × 6.0 mm"],
            ["Cables", "I/O board cable, fan cables, battery, keyboard, speakers"],
          ],
          fastener: "5× screws and the I/O board cable.",
          steps: [
            "Remove the lower case, battery, SSD plates, thermal module and Wi-Fi card.",
            "Disconnect every cable from the board.",
            "Remove the five screws and turn the board over.",
            "Disconnect the I/O board cable and lift the board out.",
          ],
          caution:
            "Photograph the cable routing before disconnecting. The I/O board cable has a short fold at the hinge.",
        },
      ],
    },
  },
  {
    id: "rack",
    name: "DeskPi RackMate T1-Plus",
    shortName: "RackMate",
    role: "10-inch open-frame rack",
    slot: "Frame",
    kind: "rack",
    summary:
      "A 6U, 10-inch open frame in aluminium. The open sides keep passive airflow moving and make every machine reachable without sliding a shelf out.",
    specs: [
      ["Rack standard", "10-inch"],
      ["Height", "6U"],
      ["Dimensions", "281 × 260 × 330 mm"],
      ["Internal width", "212 mm"],
      ["Depth", "260 mm"],
      ["Material", "Aluminium frame"],
    ],
    sources: [
      {
        label: "DeskPi RackMate T1/2 Plus",
        url: "https://wiki.deskpi.com/rackmate/rackmate-t1-2-plus/",
      },
    ],
    internals: null,
  },
];

export const DEVICE_BY_ID = Object.fromEntries(DEVICES.map((device) => [device.id, device]));
export const TEARDOWN_COUNT = new Set(DEVICES.filter((device) => device.internals).map((device) => device.internals)).size;
