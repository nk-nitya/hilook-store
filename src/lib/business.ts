/**
 * Your legal and contact details, shown on the policy pages, the complaints
 * page and the footer. Razorpay's review and Indian e-commerce rules both ask
 * for them. This is the one place to change them. A line stays hidden while
 * it is empty ("").
 */
export const BUSINESS = {
  /** The trade name on your GST registration ("M/S HI- LOOK OVERSEAS") */
  legalName: "Hi-Look Overseas",
  /** The proprietor: the person whose PAN is on the Razorpay KYC */
  owner: "Nanda Kumar",
  /** Full address with PIN code */
  address: "ZP-88, First Floor, Ansal Sushant City, Vedvyaaspuri, Meerut 250103",
  /** City whose courts handle disputes */
  city: "Meerut",
  email: "hilookoverseas@gmail.com",
  phone: "+91 86303 77657",
  /** GST number, if you have one */
  gstin: "09AKAPK1032G1ZO",
  /** The person who handles complaints */
  grievanceOfficer: "Dolly NK",
  hours: "Monday to Saturday, 10 AM to 6 PM IST",
};

/** How soon a customer should report a damaged, faulty or wrong item. */
export const REPORT_WITHIN = "24 hours";

/** Change this date whenever the terms or privacy policy change. Saved with each order. */
export const TERMS_VERSION = "2027-01-01";

export const businessName = () => BUSINESS.legalName || "Hi-Look Overseas";
