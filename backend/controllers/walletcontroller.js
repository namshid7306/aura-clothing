import Wallet from "../models/Wallet.js";

/* ================= GET WALLET ================= */
export const getWallet = async (req, res) => {
  try {
    let wallet = await Wallet.findOne({ user: req.user.id });

    if (!wallet) {
      wallet = await Wallet.create({
        user: req.user.id,
        balance: 0,
        transactions: [],
      });
    }

    res.status(200).json({
      success: true,
      wallet,
    });
  } catch (error) {
    console.error("Get wallet error:", error);
    res.status(500).json({ success: false });
  }
};

/* ================= ADD MONEY ================= */
export const addMoneyToWallet = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res
        .status(400)
        .json({ success: false, message: "Invalid amount" });
    }

    let wallet = await Wallet.findOne({ user: req.user.id });

    if (!wallet) {
      wallet = new Wallet({
        user: req.user.id,
        balance: 0,
        transactions: [],
      });
    }

    wallet.balance += amount;

    wallet.transactions.unshift({
      type: "credit",
      amount,
      description: "Money added to wallet",
    });

    await wallet.save();

    res.status(200).json({
      success: true,
      balance: wallet.balance,
      transactions: wallet.transactions,
    });
  } catch (error) {
    console.error("Add money error:", error);
    res.status(500).json({ success: false });
  }
};

/* ================= PAY WITH WALLET (NEW) ================= */
export const payWithWallet = async (req, res) => {
  try {
    const { amount } = req.body;

    if (!amount || amount <= 0) {
      return res.json({
        success: false,
        message: "Invalid payment amount",
      });
    }

    const wallet = await Wallet.findOne({ user: req.user.id });

    if (!wallet) {
      return res.json({
        success: false,
        message: "Wallet not found",
      });
    }

    if (wallet.balance < amount) {
      return res.json({
        success: false,
        message: "Insufficient wallet balance",
      });
    }

    // ✅ Deduct money
    wallet.balance -= amount;

    // ✅ Add transaction
    wallet.transactions.unshift({
      type: "debit",
      amount,
      description: "Order payment",
    });

    await wallet.save();

    res.json({
      success: true,
      balance: wallet.balance,
    });
  } catch (error) {
    console.error("Wallet payment error:", error);
    res.status(500).json({
      success: false,
      message: "Wallet payment failed",
    });
  }
};
