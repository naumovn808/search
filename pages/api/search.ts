import type { NextApiRequest, NextApiResponse } from "next";

const fruits = [
  "Apple",
  "Apricot",
  "Avocado",
  "Banana",
  "Blackberry",
  "Blueberry",
  "Cherry",
  "Date",
  "Dragonfruit",
  "Durian",
  "Grape",
  "Grapefruit",
  "Kiwi",
  "Lemon",
  "Lime",
  "Mango",
  "Melon",
  "Nectarine",
  "Orange",
  "Papaya",
  "Peach",
  "Pear",
  "Pineapple",
  "Plum",
  "Raspberry",
  "Strawberry",
  "Watermelon",
];

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  const q = (req.query.q as string) ?? "";
  const delay = 200 + Math.random() * 800;
  await new Promise((r) => setTimeout(r, delay));

  const filtered = q
    ? fruits
        .filter((f) => f.toLowerCase().includes(q.toLowerCase()))
        .slice(0, 10)
    : [];

  res.setHeader("Cache-Control", "no-store");
  res.status(200).json({ results: filtered });
}
