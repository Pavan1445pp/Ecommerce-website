// Vercel serverless function: every file in /api becomes a URL.
// This one answers GET /api/coupon?code=WELCOME10
const COUPONS = { WELCOME10: 10 }; // code -> percent off

module.exports = (req, res) => {
  const code = String(req.query.code || "").trim().toUpperCase();
  if (!Object.hasOwn(COUPONS, code)) {
    return res.status(404).json({ error: "That code isn't valid" });
  }
  return res.status(200).json({ code, percent: COUPONS[code] });
};
