import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import axios from "axios";
import dotenv from "dotenv";

dotenv.config();

const app = express();

export default app;

async function startServer() {
  const PORT = 3000;
  app.use(express.json());

  // PIX API Create Charge
  app.post("/api/pix/create", async (req, res) => {
    try {
      const { amount, customer, item, utm } = req.body;
      const encryptedUrl = process.env.DUTTYFY_PIX_URL_ENCRYPTED;

      if (!encryptedUrl) {
        return res.status(500).json({ error: "Configuração da API PIX ausente." });
      }

      const response = await axios.post(encryptedUrl, {
        amount,
        customer,
        item,
        paymentMethod: "PIX",
        utm
      });

      // In a real app, you would persist response.data.transactionId to a database here
      res.json(response.data);
    } catch (error: any) {
      console.error("Erro ao criar PIX:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Erro interno ao criar PIX" });
    }
  });

  // PIX API Get Status
  app.get("/api/pix/status", async (req, res) => {
    try {
      const { transactionId } = req.query;
      const encryptedUrl = process.env.DUTTYFY_PIX_URL_ENCRYPTED;

      if (!encryptedUrl) {
        return res.status(500).json({ error: "Configuração da API PIX ausente." });
      }

      const response = await axios.get(`${encryptedUrl}?transactionId=${encodeURIComponent(transactionId as string)}`);
      res.json(response.data);
    } catch (error: any) {
      console.error("Erro ao verificar status:", error.response?.data || error.message);
      res.status(error.response?.status || 500).json(error.response?.data || { error: "Erro interno ao verificar status" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  if (process.env.NODE_ENV === "production" && !process.env.VERCEL) {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } else if (process.env.NODE_ENV !== "production") {
    app.listen(PORT, "0.0.0.0", () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  }
}

startServer();
