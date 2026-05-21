import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

// Enable JSON bodies with generous limits for transaction datasets
app.use(express.json({ limit: "15mb" }));

// Server-side Gemini API initialization
let ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!ai) {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY environment variable is required");
    }
    ai = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return ai;
}

// API endpoint for AI Financial Analyst and insight generation
app.post("/api/gemini/analyze", async (req, res) => {
  try {
    const { transactions, question, focusType } = req.body;

    if (!transactions || !Array.isArray(transactions)) {
      return res.status(400).json({ error: "No transactions provided for analysis." });
    }

    const client = getGeminiClient();

    // Compile aggregate metrics to anchor the LLM calculations and prevent hallucination
    let totalRevenue = 0;
    let totalCost = 0;
    let totalQuantity = 0;
    const categoryMetrics: { [key: string]: { revenue: number; cost: number; qty: number } } = {};
    const regionMetrics: { [key: string]: { revenue: number; cost: number } } = {};
    const productSales: { [key: string]: { revenue: number; qty: number } } = {};
    let refundCount = 0;
    let refundValue = 0;

    transactions.forEach((t) => {
      totalRevenue += t.amount || 0;
      totalCost += t.cost || 0;
      totalQuantity += t.quantity || 0;

      if (t.category) {
        if (!categoryMetrics[t.category]) {
          categoryMetrics[t.category] = { revenue: 0, cost: 0, qty: 0 };
        }
        categoryMetrics[t.category].revenue += t.amount || 0;
        categoryMetrics[t.category].cost += t.cost || 0;
        categoryMetrics[t.category].qty += t.quantity || 0;
      }

      if (t.region) {
        if (!regionMetrics[t.region]) {
          regionMetrics[t.region] = { revenue: 0, cost: 0 };
        }
        regionMetrics[t.region].revenue += t.amount || 0;
        regionMetrics[t.region].cost += t.cost || 0;
      }

      if (t.product) {
        if (!productSales[t.product]) {
          productSales[t.product] = { revenue: 0, qty: 0 };
        }
        productSales[t.product].revenue += t.amount || 0;
        productSales[t.product].qty += t.quantity || 0;
      }

      if (t.status === "Refunded") {
        refundCount++;
        refundValue += t.amount || 0;
      }
    });

    const totalProfit = totalRevenue - totalCost;
    const grossMargin = totalRevenue > 0 ? (totalProfit / totalRevenue) * 100 : 0;
    const averageOrder = transactions.length > 0 ? totalRevenue / transactions.length : 0;

    // Build lists of top performing items
    const sortedProducts = Object.entries(productSales)
      .map(([name, val]) => ({ name, ...val }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    const sortedCategories = Object.entries(categoryMetrics)
      .map(([name, val]) => ({
        name,
        revenue: val.revenue,
        profit: val.revenue - val.cost,
        margin: val.revenue > 0 ? ((val.revenue - val.cost) / val.revenue) * 100 : 0,
        quantity: val.qty,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    const sortedRegions = Object.entries(regionMetrics)
      .map(([name, val]) => ({
        name,
        revenue: val.revenue,
        profit: val.revenue - val.cost,
        margin: val.revenue > 0 ? ((val.revenue - val.cost) / val.revenue) * 100 : 0,
      }))
      .sort((a, b) => b.revenue - a.revenue);

    // Prepare a lightweight sample list of recent or key transactions
    const transactionSample = transactions
      .slice(0, 50)
      .map((t) => `${t.date} | ${t.product} | ${t.category} | Rev: $${t.amount} | Profit: $${(t.amount - t.cost).toFixed(0)} | Region: ${t.region} | Chan: ${t.channel} | Status: ${t.status}`);

    // System instruction and user guidelines setup
    const systemInstruction = `You are an elite, senior CFO & Business Intelligence Consultant.
You analyze transactional datasets with rigorous financial precision, offering pragmatic, creative corporate advisories.
Always reference the aggregate calculations provided at the top of the prompt to ground your metrics.
Be concise but thorough, maintaining a highly professional, clinical corporate analytical tone.
Do not hallucinate and keep your calculations aligned with the provided pre-compiled stats.
Always format your response beautifully with elegant Markdown, utilizing visual structural grids or bullet tables where helpful.`;

    let userPrompt = "";

    if (focusType === "overview") {
      userPrompt = `Perform a comprehensive financial Audit & Strategic Review of the transaction database.
Active Dataset Context:
- Total Revenue: $${totalRevenue.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- Total Cost of Goods Sold (COGS): $${totalCost.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- Net Operating Profit: $${totalProfit.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
- Gross Profit Margin: ${grossMargin.toFixed(2)}%
- Total Units Transacted: ${totalQuantity.toLocaleString("en-US")}
- Average Transaction Value: $${averageOrder.toFixed(2)}
- Refund Incident count: ${refundCount} (representing total liabilities of $${refundValue.toLocaleString()})

Product Performance:
${sortedProducts.map((p) => `- ${p.name}: $${p.revenue.toLocaleString()} (Quantity: ${p.qty})`).join("\n")}

Category Diagnostics:
${sortedCategories.map((c) => `- Category [${c.name}]: Rev: $${c.revenue.toLocaleString()} | Operating Profit: $${c.profit.toLocaleString()} | Margin: ${c.margin.toFixed(1)}% | Units: ${c.quantity}`).join("\n")}

Regional Sales Distribution:
${sortedRegions.map((r) => `- Region [${r.name}]: Rev: $${r.revenue.toLocaleString()} | Profit: $${r.profit.toLocaleString()} | Margin: ${r.margin.toFixed(1)}%`).join("\n")}

Representative Dataset Sample:
${transactionSample.join("\n")}

Please detail:
1. Executive Performance Summary: An eloquent dashboard summary of high-level performance.
2. Segment Profitability Matrix: Direct analysis of the strongest and weakest categories/channels/regions.
3. Forward Strategic Recommendations: 3 crucial tactics to deploy to lower costs, maximize gross margin, and optimize product lines.`;
    } else if (focusType === "anomalies") {
      userPrompt = `Perform a Risk, Operational Leakage & Anomaly Detection on the transaction database.
Active Dataset Context:
- Total Revenue: $${totalRevenue.toLocaleString()}
- Total Profit: $${totalProfit.toLocaleString()}
- Refund Index: ${refundCount} refunds with values of $${refundValue.toLocaleString()}
- Overall Margins: ${grossMargin.toFixed(2)}%

Regional & Category breakdown for pinpointing anomalies:
Regions: ${JSON.stringify(sortedRegions)}
Categories: ${JSON.stringify(sortedCategories)}

Identify and report on the following potential risks:
1. Low Margin Leaks: Pinpoint any categories or regions with outlier low gross margins compared to the average of ${grossMargin.toFixed(1)}%.
2. Customer / Regional Hazards: Isolate sub-optimizations or anomalies in regions.
3. Refund Liabilities: Detail if the refund count of ${refundCount} points to specific product issues.
4. Strategic Solutions: State 2 internal control improvements to mitigate risk immediately. Render in clean bullet points.`;
    } else if (focusType === "growth") {
      userPrompt = `Formulate a detailed Brand Growth, Sales Acceleration, and Revenue Projection strategy based on current data.
Active Dataset Context:
- Total Transactions: ${transactions.length}
- Current Top Categories: ${sortedCategories.map((c) => c.name).join(", ")}
- Best Performing Products: ${sortedProducts.map((p) => p.name).join(", ")}

Synthesize:
1. Portfolio Multipliers: Which products represent the highest leverage opportunity for bundle cross-selling or upselling based on revenue velocity and high margins?
2. Regional Expansion Blueprint: Based on region-by-region performance, how can we replicate successes in underrepresented channels/regions?
3. Margin Boosting Playbook: Specific price modification models or operational efficiencies to raise the profit margins past the current ${grossMargin.toFixed(1)}%.`;
    } else {
      // General dynamic natural language question about the dataset
      userPrompt = `The user is querying you directly about this active sales and revenue dataset. Answer their natural language question.
User Question: "${question}"

Active Dataset Context:
- Total Revenue: $${totalRevenue.toLocaleString()}
- Total Profit: $${totalProfit.toLocaleString()}
- Total Units: ${totalQuantity.toLocaleString()}
- Overall Margin: ${grossMargin.toFixed(2)}%
- Average Order: $${averageOrder.toFixed(2)}

Perform appropriate analysis using this financial context combined with the sample transaction stream. Present your response with clear headers, elegant data tables where appropriate, and actionable summaries.`;
    }

    const response = await client.models.generateContent({
      model: "gemini-3.5-flash",
      contents: userPrompt,
      config: {
        systemInstruction,
        temperature: 0.25,
      },
    });

    const resultText = response.text || "No insights could be generated at this time.";
    res.json({ text: resultText });
  } catch (error: any) {
    console.error("Gemini API Error in backend:", error);
    res.status(500).json({ error: error?.message || "An unexpected error occurred during analysis." });
  }
});

// Start server and handle Vite / Production build outputs
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static frontend assets in production custom server bundle
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Express server running on http://localhost:${PORT} in ${process.env.NODE_ENV || "development"} mode.`);
  });
}

startServer();
