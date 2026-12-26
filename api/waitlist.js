import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { data, error } = await supabase
        .from('waitlist')
        .select('*')
        .order('joined_at', { ascending: false });
      if (error) throw error;
      return res.status(200).json(data);
    }
    if (req.method === 'POST') {
      const { email, name } = req.body;
      
      if (!email || !email.includes('@')) {
        return res.status(400).json({ error: 'Valid email is required' });
      }

      // Check for duplicates
      const { data: existing } = await supabase
        .from('waitlist')
        .select('*')
        .eq('email', email)
        .single();
      
      if (existing) {
        return res.status(409).json({ error: 'You\'re already on the waitlist!' });
      }

      const { data, error } = await supabase
        .from('waitlist')
        .insert({ email, name: name || null })
        .select()
        .single();
      
      if (error) throw error;
      return res.status(201).json({ ok: true, message: 'Welcome to the waitlist!', data });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('Waitlist API error:', err);
    res.status(500).json({ error: err.message });
  }
}