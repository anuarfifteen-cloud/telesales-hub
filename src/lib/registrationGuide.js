// Static Registration Guide content for the Workspace tab.
// Pure reference data: no records, no integrations, no network calls.

// `modes` limits a product to specific event modes. Products without it are
// available everywhere; Freedom only exists for standard and pop-up work, and
// Promotion (voucher reference) stays a carnival-only product.
export const GUIDE_PRODUCTS = [
  { key: "easi", label: "Easi" },
  { key: "mobi", label: "Mobi" },
  { key: "infinity", label: "Infinity" },
  { key: "freedom", label: "Freedom", modes: ["standard", "popup"] },
  { key: "misc", label: "PROMOTION", modes: ["carnival"] },
];

/** The products offered for one event mode. */
export const productsForMode = (mode) =>
  GUIDE_PRODUCTS.filter((product) => !product.modes || product.modes.includes(mode));

export const EVENT_MODES = [
  { key: "standard", label: "Standard Telesales" },
  { key: "popup", label: "Pop-Up / Roadshow" },
  { key: "carnival", label: "DST Carnival" },
];

/** Carnival identity, shown only while that event mode is selected. */
export const CARNIVAL = { dates: "3–6 Dec 2026", venue: "The Mall Gadong" };

const ELIGIBILITY_FORM = "https://online.forms.app/dstmarketing/eligibility-check-otherproduct";
const PORT_IN_FORM = "https://dstonlineforms.forms.app/portin-extrarewards";
const BUNDLE_FORM = "https://dst.com.bn/bundle-plan/";
const RTO_FORM = "https://dstonlineforms.forms.app/rto-verification";
const DUO_FORM = "https://dstonlineforms.forms.app/mobi-duo-registration-form";

/** Product → scenarios. Every scenario carries its reference cards and checklist. */
export const GUIDE = {
  infinity: {
    scenarios: [
      {
        key: "new",
        label: "New Registration",
        reference: [
          {
            title: "Before Registration",
            items: [
              "Personal BDCB check in Google Sheets and blacklist check in CRM.",
              "Pop-up / roadshow: complete the eligibility check form first.",
              "IC front and back, contact number, selfie, email, installation address and map location.",
            ],
          },
          {
            title: "After Registration (CRM)",
            items: [
              "Notes on the sales channel (16888, outbound, and so on).",
              "Customer location and contact: email and contact number.",
              "BDCB check notes.",
            ],
          },
        ],
        links: [{ label: "Eligibility (BDCB) Check Form", url: ELIGIBILITY_FORM }],
        steps: [
          "Get customer details, IC front and back, picture of holding IC, installation address, email, and map locations.",
          "Check BDCB using customer IC on BDCB Google Sheets.",
          "Create order using order portal.",
          "Create notes, sales noted including sales channel, order details, sales agent and date.",
          "Put BDCB status notes.",
          "Put map location link on CRM notes.",
        ],
        // Standard telesales is remote: the customer sends the documents over.
        byMode: {
          standard: {
            steps: [
              "Ask the customer to send IC front and back and a picture of themselves holding the IC, plus the installation address, email and map locations.",
              "Check BDCB using customer IC on BDCB Google Sheets.",
              "Create order using order portal.",
              "Create notes, sales noted including sales channel, order details, sales agent and date.",
              "Put BDCB status notes.",
              "Put map location link on CRM notes.",
            ],
          },
        },
      },
      {
        key: "port_in",
        label: "[PORT IN]",
        reference: [
          {
            title: "Port In Extras",
            items: [
              "Extra data reward of 100 / 120 / 200GB for 6 months only.",
              "Verify the previous telco has no contract and no outstanding balance.",
              "Transfer of ownership is allowed when the previous owner's IC, the new owner's IC and all required verification documents are provided.",
              "Fill the post-registration form after the port in is completed.",
            ],
          },
        ],
        links: [{ label: "Port In Extra Rewards Form", url: PORT_IN_FORM }],
        steps: [
          "Verify the previous telco has no contract and no outstanding balance.",
          "Collect the previous owner's IC, the new owner's IC and all required verification documents for a transfer of ownership.",
          "Complete the port in registration.",
          "Fill the port in extra rewards form.",
          "Note the extra data reward (100 / 120 / 200GB, 6 months only) in CRM.",
        ],
        byMode: {
          standard: {
            steps: [
              "Verify the previous telco has no contract and no outstanding balance.",
              "Ask the customer to send the previous owner's IC, the new owner's IC and all required verification documents for a transfer of ownership, plus a picture of the new owner holding the IC.",
              "Complete the port in registration.",
              "Fill the port in extra rewards form.",
              "Note the extra data reward (100 / 120 / 200GB, 6 months only) in CRM.",
            ],
          },
        },
      },
      {
        key: "combo",
        label: "[COMBO]",
        reference: [
          {
            title: "Infinity + Mobi Combo",
            items: [
              "Combo plans get basic data, not the supersized standalone Infinity data.",
              "Explicitly mention and confirm the Infinity data included in the bundle combo.",
              "Check whether the existing Infinity / Mobi lines are under contract.",
              "Assist with the Mobi registration when the customer has no Mobi line.",
              "Fill the bundle plan form.",
            ],
          },
        ],
        links: [{ label: "Bundle Plan", url: BUNDLE_FORM }],
        steps: [
          "Check whether the existing Infinity / Mobi lines are under contract.",
          "Confirm the Infinity data included in the bundle combo with the customer.",
          "Explain that combo plans get basic data, not the supersized standalone data.",
          "Assist with the Mobi registration when there is no Mobi line.",
          "Fill the bundle plan form.",
          "Note the combo details in CRM.",
        ],
      },
    ],
  },

  mobi: {
    scenarios: [
      {
        key: "new",
        label: "New Registration",
        reference: [
          {
            title: "Registration [NEW]",
            items: ["IC front and back.", "Selfie.", "Email.", "Address."],
          },
        ],
        links: [],
        steps: [
          "Collect IC front and back.",
          "Take the selfie.",
          "Record the email.",
          "Record the address.",
        ],
        // Standard telesales is remote, then runs through order, payment and delivery.
        byMode: {
          standard: {
            steps: [
              "Ask the customer to send IC front and back.",
              "Ask the customer to send a picture of themselves holding their IC.",
              "Record the email.",
              "Record the address.",
              "Proceed with the order via Order Portal.",
              "Verify Payment on CRM",
              "Proceed with delivery via Jira.",
            ],
          },
        },
      },
      {
        key: "combo",
        label: "[COMBO]",
        reference: [
          {
            title: "Mobi + Infinity Combo",
            items: [
              "Check the existing Infinity / Mobi contract status.",
              "Infinity and Mobi get basic data, not the supersized data.",
              "Confirm the Infinity data for the bundle combo.",
              "Assist with the Mobi registration when there is no line.",
              "Fill the bundle plan form.",
            ],
          },
        ],
        links: [{ label: "Bundle Plan", url: BUNDLE_FORM }],
        steps: [
          "Check the existing Infinity / Mobi contract status.",
          "Explain that Infinity and Mobi get basic data, not the supersized data.",
          "Confirm the Infinity data for the bundle combo with the customer.",
          "Assist with the Mobi registration when there is no line.",
          "Fill the bundle plan form.",
        ],
      },
      {
        key: "switch",
        label: "[SWITCH] / [PORT IN]",
        reference: [
          {
            title: "Switch / Port In Extras",
            items: [
              "Supersized + 2GB extra data reward for 12 months only.",
              "Check the previous telco has no contract and no outstanding balance.",
              "Transfer of ownership is allowed when the previous owner's IC, the new owner's IC and all verification documents are provided.",
              "Fill the port in extra rewards form after registration.",
            ],
          },
        ],
        links: [{ label: "Port In Extra Rewards Form", url: PORT_IN_FORM }],
        steps: [
          "Check the previous telco has no contract and no outstanding balance.",
          "Collect the previous owner's IC, the new owner's IC and all verification documents for a transfer of ownership.",
          "Complete the switch / port in registration.",
          "Fill the port in extra rewards form after registration.",
          "Note the supersized + 2GB extra data reward (12 months only) in CRM.",
        ],
        byMode: {
          standard: {
            steps: [
              "Check the previous telco has no contract and no outstanding balance.",
              "Ask the customer to send the previous owner's IC, the new owner's IC and all verification documents for a transfer of ownership, plus a picture of the new owner holding their IC.",
              "Complete the switch / port in registration.",
              "Fill the port in extra rewards form after registration.",
              "Note the supersized + 2GB extra data reward (12 months only) in CRM.",
              "Proceed with the order via Order Portal.",
              "Verify Payment on CRM",
              "Proceed with delivery via Jira.",
            ],
          },
        },
      },
      {
        key: "duo",
        label: "[DUO]",
        reference: [
          {
            title: "Mobi Duo",
            items: [
              "Standard registration applies.",
              "Check whether the existing pair is under contract.",
              "Per-line discount: $3 for M18, $5 for M30, $10 for M50.",
              "Basic data only, with a 2-year contract.",
            ],
          },
        ],
        links: [{ label: "Mobi Duo Registration Form", url: DUO_FORM }],
        steps: [
          "Complete the standard registration.",
          "Check whether the existing pair is under contract.",
          "Mention the per-line discount ($3 M18 / $5 M30 / $10 M50).",
          "Confirm basic data only with a 2-year contract.",
        ],
      },
      {
        key: "rto",
        label: "[RTO]",
        reference: [
          {
            title: "RTO Device",
            items: [
              "Check '1 IC 1 RTO device' first.",
              "Minimum 1-year existing Mobi user.",
              "24-month contract.",
              "BDCB checking applies.",
              "At a pop-up / roadshow, use the eligibility check form.",
              "Bill Cycle 1 is charged every 3rd week of the month; Bill Cycles 8, 16 and 23 are charged every 4th week of the month.",
            ],
          },
        ],
        links: [{ label: "Eligibility (RTO) Check Form", url: RTO_FORM }],
        steps: [
          "Check '1 IC 1 RTO device' first.",
          "Confirm the customer is an existing Mobi user of at least 1 year.",
          "Run the BDCB check.",
          "Prepare the 24-month contract.",
          "At a pop-up / roadshow, complete the eligibility check form.",
          "Explain the bill cycle: Bill Cycle 1 every 3rd week, Bill Cycles 8 / 16 / 23 every 4th week.",
        ],
      },
    ],
  },

  easi: {
    scenarios: [
      {
        key: "registration",
        label: "Easi Registration",
        reference: [
          {
            title: "Easi Registration (Standard Telesales)",
            items: [
              "Check the IC expiry date for a local customer, or a valid Brunei IC / valid Passport for a foreigner.",
              "Proceed with the order via Order Portal.",
              "Proceed with delivery via Jira.",
              "No recharge card is issued on a standard telesales call.",
            ],
          },
        ],
        links: [],
        steps: [
          "Check the IC expiry date (local customer).",
          "For a foreigner, confirm a valid Brunei IC or valid Passport.",
          "Proceed with the order via Order Portal.",
          "Proceed with delivery via Jira.",
        ],
        // Pop-up / roadshow registrations hand over a free card instead of a call flow.
        byMode: {
          popup: {
            reference: [
              {
                title: "Easi Registration (Pop-Up / Roadshow)",
                items: [
                  "Check the IC expiry date for a local customer, or a valid Brunei IC / valid Passport for a foreigner.",
                  "Create the profile and service account in CRM for activation.",
                  "The $5 recharge card is free: take a photo of the card to give to the customer.",
                ],
              },
            ],
            steps: [
              "Check the IC expiry date (local customer).",
              "For a foreigner, confirm a valid Brunei IC or valid Passport.",
              "Create the profile in CRM.",
              "Create the service account in CRM for activation.",
              "Give the free $5 recharge card and take a photo of it for the customer.",
            ],
          },
        },
      },
    ],
  },

  // Freedom mirrors Mobi's New Registration exactly — same reference, same
  // links, same checklist wording in every event mode.
  freedom: {
    scenarios: [
      {
        key: "new",
        label: "New Registration",
        reference: [
          {
            title: "Registration [NEW]",
            items: ["IC front and back.", "Selfie.", "Email.", "Address."],
          },
        ],
        links: [],
        steps: [
          "Collect IC front and back.",
          "Take the selfie.",
          "Record the email.",
          "Record the address.",
        ],
        // Standard telesales is remote, then runs through order, payment and delivery.
        byMode: {
          standard: {
            steps: [
              "Ask the customer to send IC front and back.",
              "Ask the customer to send a picture of themselves holding their IC.",
              "Record the email.",
              "Record the address.",
              "Proceed with the order via Order Portal.",
              "Verify Payment on CRM",
              "Proceed with delivery via Jira.",
            ],
          },
        },
      },
    ],
  },

  misc: {
    scenarios: [
      {
        key: "voucher",
        label: "Voucher Reference",
        reference: [
          {
            title: "Voucher Eligibility",
            items: [
              "Mobi 30 and above.",
              "Freedom 48 and above.",
              "Infinity 38 and above.",
              "Confirm the contract, New vs Existing status and event eligibility before issuing.",
            ],
          },
        ],
        links: [],
        steps: [
          "Confirm the plan meets the voucher tier (Mobi 30+, Freedom 48+, Infinity 38+).",
          "Check the contract status.",
          "Confirm New vs Existing line.",
          "Confirm the event eligibility.",
        ],
      },
    ],
  },
};

/** Event-specific rules, shown separately from the scenario reference. */
export const EVENT_RULES = {
  standard: {
    title: "Standard Telesales",
    items: ["No event-specific rules. Follow the scenario reference and checklist below."],
  },
  popup: {
    title: "Pop-Up / Roadshow",
    items: [
      "Collect the same documents and CRM notes as a standard registration.",
      "Complete the eligibility check form listed in the reference card first, when the product has one.",
    ],
  },
  carnival: {
    title: "DST Carnival",
    dates: CARNIVAL.dates,
    venue: CARNIVAL.venue,
    groups: [
      {
        title: "Prepaid",
        items: ["New Easi / Switch.", "One-time 8GB add-on.", "Free $5 recharge card.", "Lucky draw."],
      },
      {
        title: "Postpaid",
        items: [
          "New / Port-In.",
          "Mobi Duo, RTO, Combo MD-PL.",
          "Aman Power $99 with a minimum 12-month contract.",
          "Shopping Voucher eligibility matrix applies.",
        ],
      },
    ],
    flow: ["Registration & Payment", "DST Identifiers & Issue Slip", "AP Booth / Lucky Draw Booth"],
  },
};