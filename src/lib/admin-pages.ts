export type AdminPageConfig = {
  title: string;
  description: string;
  action?: string;
  columns: string[];
  fields: string[];
  filters?: string[];
};

export const adminPages: Record<string, AdminPageConfig> = {
  orders: {
    title: "Order management",
    description: "Review real customer orders and update their kitchen status.",
    columns: ["Order", "Customer", "Type", "Items", "Total", "Status", "Time"],
    fields: [],
    filters: ["All orders", "Pending", "Confirmed", "Preparing", "Ready", "Out for delivery", "Completed", "Cancelled"],
  },
  products: {
    title: "Menu & products",
    description: "Manage dishes, prices, categories and customer-facing availability.",
    action: "Add product",
    columns: ["Product", "Category", "Price", "Availability"],
    fields: ["Product name", "Description", "Category", "Price (ZAR)", "Image URL or file", "Availability"],
  },
  categories: {
    title: "Menu categories",
    description: "Organise menu categories and control whether they are visible in the store.",
    action: "Add category",
    columns: ["Category", "Products", "Visibility"],
    fields: ["Category name", "Description", "Visibility"],
  },
  payments: {
    title: "Payment verification",
    description: "Review payment status recorded on customer orders and update verification.",
    columns: ["Order", "Customer", "Method", "Amount", "Status", "Date"],
    fields: [],
    filters: ["All", "Pending", "Paid", "Failed", "Refunded"],
  },
  delivery: {
    title: "Delivery & collection",
    description: "Assign drivers to real orders and monitor fulfilment status.",
    action: "Assign delivery",
    columns: ["Order", "Customer", "Fulfilment", "Address / slot", "Assigned to", "Status"],
    fields: ["Order number", "Assigned driver"],
  },
  inventory: {
    title: "Ingredients & inventory",
    description: "Save ingredient quantities, reorder levels and supplier details.",
    action: "Add stock item",
    columns: ["Ingredient", "Unit", "On hand", "Reorder level", "Unit cost", "Supplier"],
    fields: ["Ingredient name", "Unit", "Quantity on hand", "Reorder level", "Unit cost", "Supplier"],
  },
  customers: {
    title: "Customer database",
    description: "View registered customers and their order history from the store database.",
    columns: ["Customer", "Phone", "Email", "Orders", "Lifetime spend", "Last order"],
    fields: [],
  },
  expenses: {
    title: "Business expenses",
    description: "Record operating costs and retain payment references.",
    action: "Add expense",
    columns: ["Description", "Category", "Date", "Payment method", "Amount"],
    fields: ["Expense description", "Category", "Date", "Amount (ZAR)", "Payment method", "Reference / notes"],
  },
  cash: {
    title: "Daily cash reconciliation",
    description: "Record opening float, cash counted and daily cash expenses.",
    action: "Start reconciliation",
    columns: ["Business date", "Opening float", "Cash counted", "Cash expenses", "Notes"],
    fields: ["Business date", "Opening float", "Cash counted", "Cash expenses", "Notes"],
  },
  analytics: {
    title: "Business analytics",
    description: "Review daily sales and order counts calculated from saved orders.",
    columns: ["Day", "Orders", "Gross sales", "Refunds", "Estimated costs", "Estimated profit"],
    fields: [],
  },
  promotions: {
    title: "Promotions & discount codes",
    description: "Maintain discount campaign details and usage limits.",
    action: "Create promotion",
    columns: ["Promotion", "Code", "Discount", "Valid until", "Usage limit", "Status"],
    fields: ["Promotion name", "Discount code", "Discount type", "Discount value", "Start date", "End date", "Usage limit", "Minimum order"],
  },
  suppliers: {
    title: "Supplier management",
    description: "Save supplier contacts, products and payment terms.",
    action: "Add supplier",
    columns: ["Supplier", "Contact person", "Phone", "Email", "Products supplied"],
    fields: ["Supplier name", "Contact person", "Phone number", "Email", "Address", "Products supplied", "Payment terms"],
  },
  purchases: {
    title: "Purchase records",
    description: "Keep supplier purchase and invoice records.",
    action: "Record purchase",
    columns: ["Purchase ref", "Supplier", "Date", "Items", "Total", "Payment status"],
    fields: ["Supplier", "Purchase date", "Invoice / reference", "Items", "Subtotal", "Tax", "Total", "Payment status"],
  },
  receipts: {
    title: "Receipts & invoices",
    description: "View receipts derived from paid or completed customer orders.",
    columns: ["Document", "Order", "Customer", "Date", "Amount", "Type"],
    fields: [],
  },
  reports: {
    title: "Business reports",
    description: "Review daily report rows calculated from saved orders.",
    columns: ["Report", "Date", "Orders", "Gross sales"],
    fields: [],
  },
  staff: {
    title: "Staff directory",
    description: "View administrator accounts and keep informational staff directory entries. Directory entries do not grant system access.",
    action: "Add staff record",
    columns: ["Name", "Email", "Role", "Last updated", "Account status"],
    fields: ["Full name", "Email address", "Role", "Temporary invite note"],
    filters: ["All roles", "Administrator", "Manager", "Cashier", "Kitchen"],
  },
  audit: {
    title: "Audit log & activity history",
    description: "Review persisted administrator sign-ins and changes to store records.",
    columns: ["Time", "User", "Action", "Area", "Details", "Result"],
    fields: [],
  },
  settings: {
    title: "Store settings",
    description: "Save store contact, fulfilment and opening-hour settings.",
    action: "Add settings",
    columns: ["Store name", "Contact phone", "Contact email", "Physical address", "Opening hours", "Delivery fee", "Minimum order", "Store status"],
    fields: ["Store name", "Contact phone", "Contact email", "Physical address", "Opening hours", "Delivery fee", "Minimum order", "Store status"],
  },
};
