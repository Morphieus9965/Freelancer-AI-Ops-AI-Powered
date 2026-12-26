import supabase from './db-client.js';

// Simulated AI analysis for demo purposes
// In production, this would call OpenAI/Claude API
function analyzeEmail(subject, body) {
  const lowerBody = (subject + ' ' + body).toLowerCase();
  
  // Extract potential requirements based on keywords
  const requirements = [];
  const timelineMatch = lowerBody.match(/(\d+\s*(days?|weeks?|months?))/i);
  const budgetMatch = lowerBody.match(/(\$[\d,]+|\d+\s*(dollars?|k|USD))/i);
  
  if (lowerBody.includes('website') || lowerBody.includes('web app') || lowerBody.includes('landing page')) {
    requirements.push({ type: 'development', item: 'Website/Web Application', confidence: 0.92 });
  }
  if (lowerBody.includes('mobile') || lowerBody.includes('ios') || lowerBody.includes('android') || lowerBody.includes('app')) {
    requirements.push({ type: 'development', item: 'Mobile App Development', confidence: 0.88 });
  }
  if (lowerBody.includes('design') || lowerBody.includes('ui') || lowerBody.includes('ux')) {
    requirements.push({ type: 'design', item: 'UI/UX Design', confidence: 0.90 });
  }
  if (lowerBody.includes('api') || lowerBody.includes('backend') || lowerBody.includes('integration')) {
    requirements.push({ type: 'development', item: 'API/Backend Development', confidence: 0.85 });
  }
  if (lowerBody.includes('ecommerce') || lowerBody.includes('shop') || lowerBody.includes('store') || lowerBody.includes('payment')) {
    requirements.push({ type: 'development', item: 'E-commerce Solution', confidence: 0.87 });
  }
  if (lowerBody.includes('dashboard') || lowerBody.includes('admin panel') || lowerBody.includes('analytics')) {
    requirements.push({ type: 'development', item: 'Dashboard/Admin Panel', confidence: 0.84 });
  }
  if (lowerBody.includes('seo') || lowerBody.includes('marketing') || lowerBody.includes('optimization')) {
    requirements.push({ type: 'marketing', item: 'SEO/Digital Marketing', confidence: 0.82 });
  }
  if (lowerBody.includes('branding') || lowerBody.includes('logo') || lowerBody.includes('identity')) {
    requirements.push({ type: 'design', item: 'Branding & Identity', confidence: 0.86 });
  }
  if (lowerBody.includes('automation') || lowerBody.includes('workflow') || lowerBody.includes('zapier')) {
    requirements.push({ type: 'automation', item: 'Workflow Automation', confidence: 0.83 });
  }
  if (lowerBody.includes('database') || lowerBody.includes('migration') || lowerBody.includes('data')) {
    requirements.push({ type: 'development', item: 'Database Design/Migration', confidence: 0.80 });
  }
  
  // Determine urgency
  let urgency = 'normal';
  if (lowerBody.includes('urgent') || lowerBody.includes('asap') || lowerBody.includes('immediately') || lowerBody.includes('yesterday')) {
    urgency = 'high';
  } else if (lowerBody.includes('soon') || lowerBody.includes('next week') || lowerBody.includes('this month')) {
    urgency = 'medium';
  }
  
  // Estimate budget range
  let estimatedBudget = null;
  if (budgetMatch) {
    estimatedBudget = budgetMatch[0];
  } else if (requirements.length > 0) {
    const baseEstimates = { development: 5000, design: 2500, marketing: 2000, automation: 3500 };
    const total = requirements.reduce((sum, r) => sum + (baseEstimates[r.type] || 3000), 0);
    estimatedBudget = `$${(total * 0.8).toLocaleString()} - $${(total * 1.5).toLocaleString()}`;
  }
  
  // Generate suggested tasks
  const suggestedTasks = requirements.map((req, i) => ({
    title: `${req.item} - Initial Research`,
    description: `Research and plan the ${req.item.toLowerCase()} requirements`,
    priority: i === 0 ? 'high' : 'medium'
  }));
  suggestedTasks.push(
    { title: 'Schedule Discovery Call', description: 'Set up a meeting with the client to discuss project details', priority: 'high' },
    { title: 'Create Project Proposal', description: 'Draft a detailed proposal with timeline and pricing', priority: 'medium' }
  );
  
  // Generate draft proposal content
  const proposalDraft = generateProposalDraft(requirements, timelineMatch, estimatedBudget);
  
  return {
    requirements,
    urgency,
    estimatedBudget,
    timeline: timelineMatch ? timelineMatch[1] : 'To be discussed',
    suggestedTasks,
    proposalDraft,
    confidence: Math.min(0.95, 0.7 + (requirements.length * 0.03)),
    analyzedAt: new Date().toISOString()
  };
}

function generateProposalDraft(requirements, timeline, budget) {
  const scopeItems = requirements.map(r => `- **${r.item}**: Full lifecycle from discovery to delivery`).join('\n');
  
  return `# Project Proposal

## Scope of Work

${scopeItems}

## Timeline

${timeline ? `Estimated duration: ${timeline}` : 'Timeline to be determined after discovery call'}

## Investment

${budget ? `Estimated investment: ${budget}` : 'Pricing to be determined based on final scope'}

## What's Included

- Initial discovery & requirements gathering
- Detailed project planning & wireframes
- Design mockups & revisions
- Development & testing
- Deployment & launch support
- 30 days post-launch support

## Next Steps

1. Schedule a discovery call to discuss your vision
2. Receive a detailed proposal with fixed pricing
3. Review and provide feedback
4. Sign off and kick off the project

Looking forward to working together!`;
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'POST') {
      const { emailId } = req.body;
      
      // Fetch the email
      const { data: email, error } = await supabase
        .from('emails')
        .select('*')
        .eq('id', emailId)
        .single();
      
      if (error) throw error;
      if (!email) return res.status(404).json({ error: 'Email not found' });
      
      // Run AI analysis
      const analysis = analyzeEmail(email.subject, email.body);
      
      // Update email with analysis and status
      const { data: updated, error: updateError } = await supabase
        .from('emails')
        .update({ status: 'analyzed', ai_analysis: analysis })
        .eq('id', emailId)
        .select()
        .single();
      
      if (updateError) throw updateError;
      
      return res.status(200).json({ email: updated, analysis });
    }
    res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('AI Analysis error:', err);
    res.status(500).json({ error: err.message });
  }
}