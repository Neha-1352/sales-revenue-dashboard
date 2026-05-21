import { Transaction } from "./types";

// Generates high-fidelity random historical dates over the past 18 months
function getRandomDate(monthsAgoStart: number, monthsAgoEnd: number): string {
  const now = new Date();
  const start = new Date();
  start.setMonth(now.getMonth() - monthsAgoStart);
  const end = new Date();
  end.setMonth(now.getMonth() - monthsAgoEnd);
  
  const randomTime = start.getTime() + Math.random() * (end.getTime() - start.getTime());
  const date = new Date(randomTime);
  return date.toISOString().split('T')[0];
}

// SaaS Dataset Generator
export function generateSaaSTransactions(): Transaction[] {
  const customers = ["NexaCorp Systems", "Cyberdyne Solutions", "OmniCorp Global", "StarkTech Industrial", "Tyrell Biomedia", "Initech Software", "ACME Enterprise", "Wayne Enterprises", "Hooli Tech", "Massive Dynamic"];
  const products = [
    { name: "Enterprise Pro Seat", category: "Software Subscription", price: 240, cost: 36 }, // High margin
    { name: "Standard Growth License", category: "Software Subscription", price: 80, cost: 12 },
    { name: "High-Volume API Access", category: "Data Integrations", price: 1200, cost: 360 }, // Large value
    { name: "Custom SSO / Security Hub", category: "Core Addons", price: 450, cost: 90 },
    { name: "Premium Priority Support", category: "Professional Services", price: 300, cost: 180 }, // Lower margin (labor)
    { name: "Dedicated Onboarding Consult", category: "Professional Services", price: 1500, cost: 1100 }
  ];
  const regions = ["North America", "Europe (EMEA)", "APAC Region", "Latin America"];
  const channels: Array<Transaction['channel']> = ["Direct", "Online Store", "Reseller", "Enterprise"];

  const transactions: Transaction[] = [];

  // Generate 120 transactions spanning 15 months
  for (let i = 1; i <= 120; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const quantity = product.category === "Software Subscription" 
      ? Math.floor(Math.random() * 25) + 5 
      : Math.floor(Math.random() * 3) + 1;
    
    const amount = product.price * quantity;
    const cost = product.cost * quantity;
    const date = getRandomDate(14, 0);

    // Some refunds mainly on Profesional Services onboarding if random
    let status: Transaction['status'] = "Completed";
    const randStatus = Math.random();
    if (randStatus < 0.04) {
      status = "Refunded";
    } else if (randStatus < 0.08) {
      status = "Pending";
    }

    transactions.push({
      id: `SaaS-${1000 + i}`,
      date,
      product: product.name,
      category: product.category,
      amount,
      quantity,
      cost,
      customer: customers[Math.floor(Math.random() * customers.length)],
      region: regions[Math.floor(Math.random() * regions.length)],
      channel: channels[Math.floor(Math.random() * channels.length)],
      status
    });
  }

  // Sort chronologically
  return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

// Consumer Electronics Dataset Generator
export function generateElectronicsTransactions(): Transaction[] {
  const customers = ["Apex BestBuy", "Digital Universe", "MicroCenter Retail", "Amazon B2B Logistics", "Target Corp Supply", "Costco Wholesale Corp", "TechWorld Direct", "Wired Outlets"];
  const products = [
    { name: "Quantum Laptop Pro 16\"", category: "Computers", price: 1899, cost: 1350 }, // High revenue, medium margin
    { name: "Apex Wireless Buds", category: "Audio", price: 149, cost: 60 }, // High margin
    { name: "SlatePad Ultra Canvas", category: "Computers", price: 799, cost: 520 },
    { name: "Synapse Smartwatch 3", category: "Wearables", price: 349, cost: 190 },
    { name: "Aura Noise-Canceling Headphones", category: "Audio", price: 299, cost: 130 },
    { name: "Solar-Powerstation 500W", category: "Power & Utility", price: 449, cost: 310 }
  ];
  const regions = ["North America", "Western Europe", "Northern Europe", "APAC Region", "Latin America"];
  const channels: Array<Transaction['channel']> = ["Direct", "Online Store", "Reseller"];

  const transactions: Transaction[] = [];

  // Generate 150 transactions
  for (let i = 1; i <= 150; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const quantity = Math.floor(Math.random() * 8) + 1;
    const amount = product.price * quantity;
    const cost = product.cost * quantity;
    const date = getRandomDate(14, 0);

    let status: Transaction['status'] = "Completed";
    const randStatus = Math.random();
    if (randStatus < 0.06 && product.category === "Audio") {
      // Audio has higher refund rates sometimes due to fit
      status = "Refunded";
    } else if (randStatus < 0.03) {
      status = "Refunded";
    } else if (randStatus < 0.07) {
      status = "Pending";
    }

    transactions.push({
      id: `ELEC-${1000 + i}`,
      date,
      product: product.name,
      category: product.category,
      amount,
      quantity,
      cost,
      customer: customers[Math.floor(Math.random() * customers.length)],
      region: regions[Math.floor(Math.random() * regions.length)],
      channel: channels[Math.floor(Math.random() * channels.length)],
      status
    });
  }

  return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

// Eco Goods/Apparel Dataset Generator
export function generateEcoTransactions(): Transaction[] {
  const customers = ["Patagonia Co-Op", "REI Co-Op Stores", "EarthFit Retailers", "GreenSoles Outlet", "NatureStore Online", "Pacific Trail Distributors", "Yogis Collective", "Whole Foods Merch"];
  const products = [
    { name: "Nomad Bamboo Travel Pack", category: "Bags & Gear", price: 125, cost: 45 }, // High profit margin
    { name: "Organic Cotton Cloud Hoodie", category: "Apparel", price: 85, cost: 35 },
    { name: "Trailblazer Recycled Weatherproofing Parka", category: "Apparel", price: 220, cost: 110 },
    { name: "Terra Cork Yoga Slipway Mat", category: "Wellness", price: 65, cost: 20 },
    { name: "HydroSteel Double-Wall Flask", category: "Accessories", price: 38, cost: 12 },
    { name: "Renew Grid Fleece Crew", category: "Apparel", price: 95, cost: 42 }
  ];
  const regions = ["Pacific West", "Atlantic East", "Alpine Europe", "ANZ Region"];
  const channels: Array<Transaction['channel']> = ["Direct", "Online Store", "Reseller"];

  const transactions: Transaction[] = [];

  // Generate 130 transactions
  for (let i = 1; i <= 130; i++) {
    const product = products[Math.floor(Math.random() * products.length)];
    const quantity = Math.floor(Math.random() * 12) + 2; // larger retail bundles
    const amount = product.price * quantity;
    const cost = product.cost * quantity;
    const date = getRandomDate(14, 0);

    let status: Transaction['status'] = "Completed";
    const randStatus = Math.random();
    if (randStatus < 0.05) {
      status = "Refunded";
    } else if (randStatus < 0.10) {
      status = "Pending";
    }

    transactions.push({
      id: `ECO-${1000 + i}`,
      date,
      product: product.name,
      category: product.category,
      amount,
      quantity,
      cost,
      customer: customers[Math.floor(Math.random() * customers.length)],
      region: regions[Math.floor(Math.random() * regions.length)],
      channel: channels[Math.floor(Math.random() * channels.length)],
      status
    });
  }

  return transactions.sort((a, b) => a.date.localeCompare(b.date));
}

// Convert transactions to raw CSV helper
export function transactionsToCSV(transactions: Transaction[]): string {
  const headers = ["ID", "Date", "Product", "Category", "Revenue", "Cost", "Quantity", "Customer", "Region", "Channel", "Status"];
  const rows = transactions.map(t => [
    t.id,
    t.date,
    t.product.replace(/"/g, '""'),
    t.category.replace(/"/g, '""'),
    t.amount.toString(),
    t.cost.toString(),
    t.quantity.toString(),
    t.customer.replace(/"/g, '""'),
    t.region.replace(/"/g, '""'),
    t.channel,
    t.status
  ]);

  return [headers.join(","), ...rows.map(r => r.map(f => `"${f}"`).join(","))].join("\n");
}

// Parse imported CSV string into Transaction object array with rigorous validation
export function parseCSVToTransactions(csvText: string): Transaction[] {
  const transactions: Transaction[] = [];
  const lines = csvText.split(/\r?\n/);
  if (lines.length < 2) return [];

  // Clean lines and skip clean empty lines
  const filteredLines = lines.map(line => line.trim()).filter(line => line.length > 0);
  if (filteredLines.length < 2) return [];

  const headerRaw = filteredLines[0];
  
  // Custom smart CSV line splitter that respects inner quotes
  const splitCSVLine = (line: string): string[] => {
    const result: string[] = [];
    let curVal = '';
    let inQuotes = false;
    for (let charCount = 0; charCount < line.length; charCount++) {
      const char = line[charCount];
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(curVal.trim().replace(/^"|"$/g, ''));
        curVal = '';
      } else {
        curVal += char;
      }
    }
    result.push(curVal.trim().replace(/^"|"$/g, ''));
    return result;
  };

  const headers = splitCSVLine(headerRaw).map(h => h.toLowerCase());

  // Trace column indexes
  const colIndex = (aliases: string[]): number => {
    for (const alias of aliases) {
      const idx = headers.findIndex(h => h.includes(alias) || alias.includes(h));
      if (idx !== -1) return idx;
    }
    return -1;
  };

  const idIdx = colIndex(["id"]);
  const dateIdx = colIndex(["date", "time"]);
  const prodIdx = colIndex(["prod", "item"]);
  const catIdx = colIndex(["cat", "group"]);
  const revIdx = colIndex(["rev", "amount", "sales", "price"]);
  const costIdx = colIndex(["cost", "cogs", "expense"]);
  const qtyIdx = colIndex(["qty", "quant", "unit"]);
  const custIdx = colIndex(["cust", "client", "buyer"]);
  const regIdx = colIndex(["region", "loc", "zone"]);
  const chanIdx = colIndex(["chan", "type"]);
  const statIdx = colIndex(["stat", "progress"]);

  // We loop lines starting from line 1
  for (let i = 1; i < filteredLines.length; i++) {
    try {
      const cols = splitCSVLine(filteredLines[i]);
      if (cols.length < 3) continue;

      const product = prodIdx !== -1 ? cols[prodIdx] || "Unlabeled Product" : (cols[2] || "Product");
      const category = catIdx !== -1 ? cols[catIdx] || "General" : (cols[3] || "General");
      const amount = parseFloat((revIdx !== -1 ? cols[revIdx] : cols[4])?.replace(/[^0-9.]/g, '') || "100");
      const cost = parseFloat((costIdx !== -1 ? cols[costIdx] : cols[5])?.replace(/[^0-9.]/g, '') || (amount * 0.4).toString());
      const quantity = parseInt((qtyIdx !== -1 ? cols[qtyIdx] : cols[6])?.replace(/[^0-9]/g, '') || "1");
      const customer = custIdx !== -1 ? cols[custIdx] || "Individual Consumer" : (cols[7] || "Customer");
      const region = regIdx !== -1 ? cols[regIdx] || "Global Market" : (cols[8] || "Global Market");
      
      let rawChannel = (chanIdx !== -1 ? cols[chanIdx] : cols[9]) || "Online Store";
      let channel: Transaction['channel'] = "Online Store";
      if (/direct/i.test(rawChannel)) channel = "Direct";
      else if (/enterprise/i.test(rawChannel)) channel = "Enterprise";
      else if (/resell/i.test(rawChannel)) channel = "Reseller";

      let rawStatus = (statIdx !== -1 ? cols[statIdx] : cols[10]) || "Completed";
      let status: Transaction['status'] = "Completed";
      if (/refund/i.test(rawStatus)) status = "Refunded";
      else if (/pend/i.test(rawStatus)) status = "Pending";

      const tDateRaw = (dateIdx !== -1 ? cols[dateIdx] : cols[1]) || new Date().toISOString().split('T')[0];
      // Format/Validate date
      let date = tDateRaw;
      if (!/^\d{4}-\d{2}-\d{2}$/.test(tDateRaw)) {
        const dObj = new Date(tDateRaw);
        if (!isNaN(dObj.getTime())) {
          date = dObj.toISOString().split('T')[0];
        } else {
          date = new Date().toISOString().split('T')[0];
        }
      }

      transactions.push({
        id: idIdx !== -1 ? cols[idIdx] || `IMP-${1000 + i}` : `IMP-${1000 + i}`,
        date,
        product,
        category,
        amount,
        quantity,
        cost,
        customer,
        region,
        channel,
        status
      });
    } catch (e) {
      console.warn("CSV Row parse issue on row: ", i, e);
    }
  }

  return transactions;
}
