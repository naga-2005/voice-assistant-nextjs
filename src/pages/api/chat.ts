import type { NextApiRequest, NextApiResponse } from 'next';
import OpenAI from 'openai';
const openai = new OpenAI({apiKey: process.env.OPENAI_API_KEY});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const {prompt} = req.body;
  const chat = await openai.chat.completions.create({
    model:'gpt-4o-mini',
    messages:[{role:'user',content:prompt}]
  });
  res.json(chat);
}
