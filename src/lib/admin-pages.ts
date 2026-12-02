export type AdminPageConfig = {
  title: string;
  description: string;
  eyebrow?: string;
  action?: string;
  stats: { label: string; value: string; note: string }[];
  columns: string[];
  rows: string[][];
  fields: string[];
  filters?: string[];
};

export const adminPages: Record<string, AdminPageConfig> = {
  orders: {
    title: "Order management", description: "Review incoming orders and keep every order moving through the kitchen.", action: "Create order",
    stats: [{label:"New orders",value:"8",note:"Awaiting acceptance"},{label:"Preparing",value:"5",note:"In the kitchen"},{label:"Ready",value:"3",note:"Awaiting handover"},{label:"Today's orders",value:"26",note:"Demo figures"}],
    columns:["Order","Customer","Type","Items","Total","Status","Time"],
    rows:[["#NKK-1048","Thabo M.","Delivery","2 items","R185.00","New","09:42"],["#NKK-1047","Lerato K.","Collection","3 items","R240.00","Preparing","09:31"],["#NKK-1046","Kabelo R.","Delivery","1 item","R95.00","Ready","09:18"],["#NKK-1045","Mpho S.","Collection","4 items","R320.00","Completed","08:56"]],
    fields:["Customer name","Phone number","Order type","Items","Order total"], filters:["All orders","New","Accepted","Preparing","Ready","Completed","Cancelled"]
  },
  products: {
    title:"Menu & products", description:"Manage dishes, descriptions, prices, availability and product images.", action:"Add product",
    stats:[{label:"Menu items",value:"32",note:"Across all categories"},{label:"Available",value:"27",note:"Visible to customers"},{label:"Unavailable",value:"5",note:"Temporarily hidden"},{label:"Categories",value:"7",note:"Menu groups"}],
    columns:["Product","Category","Price","Availability","Last updated"], rows:[["Beef Kota","Kotas","R65.00","Available","Today"],["Chicken Platter","Platters","R145.00","Available","Yesterday"],["Pap & Beef Stew","Traditional","R95.00","Available","Yesterday"],["Large Chips","Sides","R35.00","Unavailable","Mon"]],
    fields:["Product name","Description","Category","Price (ZAR)","Image URL or file","Availability"]
  },
  categories: {
    title:"Menu categories",description:"Organise the menu into clear sections customers can browse.",action:"Add category",
    stats:[{label:"Categories",value:"7",note:"Menu sections"},{label:"Active",value:"6",note:"Shown in store"},{label:"Hidden",value:"1",note:"Not customer-facing"}],
    columns:["Category","Products","Visibility","Display order"],rows:[["Kotas","8","Visible","1"],["Platters","6","Visible","2"],["Traditional meals","7","Visible","3"],["Drinks","5","Visible","4"]],
    fields:["Category name","Description","Display order","Visibility"]
  },
  payments: {
    title:"Payment verification",description:"Review payment references and confirm payments before fulfilling orders.",action:"Record payment",
    stats:[{label:"Awaiting verification",value:"4",note:"Needs review"},{label:"Verified today",value:"18",note:"Demo figures"},{label:"Payment total",value:"R3,480",note:"Today, demo"},{label:"Flagged",value:"1",note:"Requires attention"}],
    columns:["Reference","Order","Customer","Method","Amount","Status"],rows:[["PAY-8201","#NKK-1048","Thabo M.","EFT","R185.00","Pending"],["PAY-8200","#NKK-1047","Lerato K.","Card","R240.00","Verified"],["PAY-8199","#NKK-1046","Kabelo R.","Cash on delivery","R95.00","Pending"]],
    fields:["Order number","Payment method","Payment reference","Amount","Verification note"],filters:["All","Pending","Verified","Rejected"]
  },
  delivery: {
    title:"Delivery & collection",description:"Coordinate fulfilment, collection slots, delivery addresses and handovers.",action:"Assign delivery",
    stats:[{label:"Deliveries",value:"9",note:"Today, demo"},{label:"Collections",value:"7",note:"Today, demo"},{label:"Awaiting dispatch",value:"3",note:"Ready orders"},{label:"Completed",value:"13",note:"Today, demo"}],
    columns:["Order","Customer","Fulfilment","Address / slot","Assigned to","Status"],rows:[["#NKK-1048","Thabo M.","Delivery","Seshego Zone 2","Unassigned","Awaiting dispatch"],["#NKK-1047","Lerato K.","Collection","10:15 collection","—","Preparing"],["#NKK-1046","Kabelo R.","Delivery","Flora Park","Driver 1","On the way"]],
    fields:["Order number","Fulfilment type","Delivery address / collection time","Assigned driver","Delivery fee"]
  },
  inventory: {
    title:"Ingredients & inventory",description:"Track ingredient quantities, stock levels and items that need replenishing.",action:"Add stock item",
    stats:[{label:"Stock items",value:"41",note:"Tracked ingredients"},{label:"Low stock",value:"6",note:"Reorder recommended"},{label:"Out of stock",value:"2",note:"Review urgently"},{label:"Stock value",value:"R8,420",note:"Demo estimate"}],
    columns:["Ingredient","Unit","On hand","Reorder level","Status"],rows:[["Beef mince","kg","4.5","8","Low stock"],["Potatoes","kg","22","10","In stock"],["Cooking oil","L","0","5","Out of stock"],["Cheese","kg","3","4","Low stock"]],
    fields:["Ingredient name","Unit","Quantity on hand","Reorder level","Unit cost","Supplier"]
  },
  customers: {
    title:"Customer database",description:"View customer contact details, order history and customer activity.",action:"Add customer",
    stats:[{label:"Customers",value:"486",note:"Demo total"},{label:"New this month",value:"38",note:"Demo total"},{label:"Repeat customers",value:"62%",note:"Demo rate"},{label:"Average orders",value:"3.4",note:"Per customer, demo"}],
    columns:["Customer","Phone","Email","Orders","Lifetime spend","Last order"],rows:[["Thabo M.","071 000 0001","thabo@example.com","12","R1,840","Today"],["Lerato K.","072 000 0002","lerato@example.com","8","R1,120","Today"],["Kabelo R.","073 000 0003","kabelo@example.com","3","R420","Yesterday"]],
    fields:["Full name","Phone number","Email address","Customer notes"]
  },
  expenses: {
    title:"Business expenses",description:"Record operating costs and keep supporting references for each expense.",action:"Add expense",
    stats:[{label:"Expenses today",value:"R1,240",note:"Demo figures"},{label:"This week",value:"R5,860",note:"Demo figures"},{label:"This month",value:"R18,420",note:"Demo figures"}],
    columns:["Date","Description","Category","Payment method","Amount"],rows:[["Today","Fresh produce","Ingredients","EFT","R680.00"],["Today","Gas refill","Utilities","Cash","R350.00"],["Yesterday","Packaging","Packaging","Card","R210.00"]],
    fields:["Expense description","Category","Date","Amount (ZAR)","Payment method","Reference / notes"]
  },
  cash: {
    title:"Daily cash reconciliation",description:"Compare expected cash with counted cash and record any variance.",action:"Start reconciliation",
    stats:[{label:"Expected cash",value:"R2,450",note:"Demo amount"},{label:"Counted cash",value:"—",note:"Not submitted"},{label:"Variance",value:"—",note:"Awaiting count"},{label:"Last closed day",value:"Yesterday",note:"Demo record"}],
    columns:["Business date","Opening float","Cash sales","Cash expenses","Expected closing","Status"],rows:[["Yesterday","R500","R2,450","R350","R2,600","Closed"],["Monday","R500","R1,980","R120","R2,360","Closed"]],
    fields:["Business date","Opening float","Cash counted","Cash expenses","Notes"]
  },
  analytics: {
    title:"Business analytics",description:"Monitor sales performance, order volume, average basket size and profitability.",action:"Export overview",
    stats:[{label:"Gross sales",value:"R12,840",note:"Demo · This week"},{label:"Orders",value:"142",note:"Demo · This week"},{label:"Average order",value:"R90.42",note:"Demo · This week"},{label:"Estimated profit",value:"R4,120",note:"Demo estimate"}],
    columns:["Day","Orders","Gross sales","Refunds","Estimated costs","Estimated profit"],rows:[["Monday","18","R1,620","R0","R980","R640"],["Tuesday","22","R1,940","R95","R1,180","R665"],["Wednesday","25","R2,210","R0","R1,310","R900"],["Thursday","20","R1,870","R0","R1,110","R760"]],
    fields:["Date range","Report type"]
  },
  promotions: {
    title:"Promotions & discount codes",description:"Create campaigns and control discount rules, validity periods and usage limits.",action:"Create promotion",
    stats:[{label:"Active promotions",value:"3",note:"Demo data"},{label:"Redemptions",value:"64",note:"This month, demo"},{label:"Discount value",value:"R860",note:"Demo total"}],
    columns:["Promotion","Code","Discount","Valid until","Usage","Status"],rows:[["Lunch special","LUNCH10","10%","30 Dec 2026","22 / 100","Active"],["Welcome offer","WELCOME15","15%","31 Dec 2026","42 / 200","Active"],["Free delivery","DELIVERY","R25","Expired","18 / 50","Expired"]],
    fields:["Promotion name","Discount code","Discount type","Discount value","Start date","End date","Usage limit","Minimum order"]
  },
  suppliers: {
    title:"Supplier management",description:"Keep supplier contacts, product ranges and account details organised.",action:"Add supplier",
    stats:[{label:"Suppliers",value:"12",note:"Demo records"},{label:"Active",value:"10",note:"Available suppliers"},{label:"Awaiting payment",value:"2",note:"Demo records"}],
    columns:["Supplier","Contact person","Phone","Email","Products supplied","Status"],rows:[["Fresh Foods Wholesale","M. Mokoena","015 000 0001","sales@example.com","Meat & produce","Active"],["Limpopo Packaging","K. Molefe","015 000 0002","orders@example.com","Packaging","Active"]],
    fields:["Supplier name","Contact person","Phone number","Email","Address","Products supplied","Payment terms"]
  },
  purchases: {
    title:"Purchase records",description:"Record stock purchases and link them to suppliers and inventory updates.",action:"Record purchase",
    stats:[{label:"Purchases this month",value:"24",note:"Demo records"},{label:"Purchase value",value:"R16,820",note:"Demo total"},{label:"Unpaid invoices",value:"2",note:"Demo records"}],
    columns:["Purchase ref","Supplier","Date","Items","Total","Payment status"],rows:[["PO-208","Fresh Foods Wholesale","Today","5","R2,450","Paid"],["PO-207","Limpopo Packaging","Yesterday","3","R1,280","Unpaid"]],
    fields:["Supplier","Purchase date","Invoice / reference","Items","Subtotal","Tax","Total","Payment status"]
  },
  receipts: {
    title:"Receipts & invoices",description:"Find completed transactions and prepare printable customer documents.",action:"Create receipt",
    stats:[{label:"Receipts today",value:"18",note:"Demo total"},{label:"Invoices issued",value:"6",note:"This month, demo"},{label:"Awaiting documents",value:"2",note:"Demo total"}],
    columns:["Document","Order","Customer","Date","Amount","Type"],rows:[["REC-1048","#NKK-1048","Thabo M.","Today","R185.00","Receipt"],["INV-1041","#NKK-1039","Lerato K.","Yesterday","R420.00","Invoice"]],
    fields:["Order number","Customer","Document type","Business details","Notes"]
  },
  reports: {
    title:"Business reports",description:"Prepare daily, weekly and monthly summaries for sales, costs and operations.",action:"Generate report",
    stats:[{label:"Available reports",value:"8",note:"Report templates"},{label:"Last generated",value:"Yesterday",note:"Demo record"},{label:"Scheduled reports",value:"0",note:"Not configured"}],
    columns:["Report","Period","Generated","Format","Status"],rows:[["Daily sales summary","Yesterday","Yesterday 18:00","PDF","Ready"],["Weekly performance","Last week","Monday 08:00","CSV","Ready"],["Monthly expenses","November 2026","—","PDF","Not generated"]],
    fields:["Report type","Start date","End date","File format"]
  },
  staff: {
    title:"Staff & role permissions",description:"Manage administrator accounts and define what each role can access.",action:"Invite staff member",
    stats:[{label:"Staff accounts",value:"4",note:"Demo records"},{label:"Administrators",value:"1",note:"Full access"},{label:"Managers",value:"1",note:"Operations access"},{label:"Staff",value:"2",note:"Limited access"}],
    columns:["Name","Email","Role","Last active","Account status"],rows:[["Store Admin","admin@example.com","Administrator","Today","Active"],["Kitchen Manager","manager@example.com","Manager","Today","Active"],["Cashier","cashier@example.com","Cashier","Yesterday","Active"]],
    fields:["Full name","Email address","Role","Temporary invite note"],filters:["All roles","Administrator","Manager","Cashier","Kitchen"]
  },
  audit: {
    title:"Audit log & activity history",description:"Review important actions taken in the admin area for accountability.",action:"Export activity",
    stats:[{label:"Events today",value:"34",note:"Demo records"},{label:"Staff members active",value:"3",note:"Demo records"},{label:"Flagged events",value:"0",note:"No flags in demo"}],
    columns:["Time","User","Action","Area","Details","Result"],rows:[["09:42","Store Admin","Updated order status","Orders","#NKK-1047 → Preparing","Success"],["09:30","Cashier","Verified payment","Payments","PAY-8200","Success"],["08:55","Store Admin","Updated product price","Menu","Beef Kota","Success"]],
    fields:["User","Activity type","Date range"]
  },
  settings: {
    title:"Store settings",description:"Configure store information, opening hours, fulfilment and operational preferences.",action:"Save settings",
    stats:[{label:"Store status",value:"Open",note:"Demo setting"},{label:"Fulfilment methods",value:"2",note:"Delivery & collection"},{label:"Currency",value:"ZAR",note:"South African rand"}],
    columns:["Setting","Current value","Description"],rows:[["Store name","NYAMA KU KWANI","Customer-facing name"],["Location","Polokwane, Limpopo","Store location"],["Currency","ZAR (R)","Prices displayed in rand"],["Order fulfilment","Delivery & collection","Enabled methods"]],
    fields:["Store name","Contact phone","Contact email","Physical address","Opening hours","Delivery fee","Minimum order","Store status"]
  }
};
