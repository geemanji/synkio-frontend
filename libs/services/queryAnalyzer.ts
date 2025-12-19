export type QueryComplexity = 'simple' | 'complex';

export interface QueryAnalysis {
  complexity: QueryComplexity;
  requiresFunctionCalling: boolean;
  confidence: number;
  detectedIntents: string[];
}

const SIMPLE_KEYWORDS = [
  'search', 'find', 'show', 'list', 'browse', 'what', 'who', 'where', 
  'when', 'how many', 'tell me', 'explain', 'describe', 'info', 'information'
];

const COMPLEX_KEYWORDS = [
  'buy', 'purchase', 'order', 'create', 'escrow', 'dispute', 'release', 
  'wallet', 'fund', 'send', 'pay', 'transaction', 'cancel', 'refund',
  'dispute', 'file', 'claim', 'withdraw', 'deposit'
];

const FUNCTION_CALLING_KEYWORDS = [
  'create_escrow', 'release_payment', 'file_dispute', 'get_wallet_balance',
  'fund_wallet', 'create_vendor', 'check_reputation', 'get_transaction_status',
  'submit_feedback', 'search_vendors', 'search_products', 'get_product'
];

export function analyzeQueryComplexity(message: string, context?: any): QueryAnalysis {
  const lowerMessage = message.toLowerCase();
  
  const detectedIntents: string[] = [];
  let requiresFunctionCalling = false;
  let complexityScore = 0;
  
  const simpleMatches = SIMPLE_KEYWORDS.filter(kw => lowerMessage.includes(kw)).length;
  const complexMatches = COMPLEX_KEYWORDS.filter(kw => lowerMessage.includes(kw)).length;
  const functionMatches = FUNCTION_CALLING_KEYWORDS.filter(kw => lowerMessage.includes(kw)).length;
  
  if (simpleMatches > 0) {
    detectedIntents.push('search', 'information');
    complexityScore -= simpleMatches;
  }
  
  if (complexMatches > 0) {
    detectedIntents.push('transaction', 'action');
    complexityScore += complexMatches * 2;
  }
  
  if (functionMatches > 0 || complexMatches > 0) {
    requiresFunctionCalling = true;
    complexityScore += 5;
  }
  
  if (context?.activeTransaction || context?.currentIntent === 'purchase') {
    complexityScore += 3;
    requiresFunctionCalling = true;
  }
  
  const hasAmount = /\$?\d+(\.\d+)?\s*(eth|usd|usdc|weth)/gi.test(message);
  if (hasAmount && complexMatches > 0) {
    complexityScore += 2;
    requiresFunctionCalling = true;
  }
  
  const complexity: QueryComplexity = complexityScore >= 3 ? 'complex' : 'simple';
  const confidence = Math.min(0.95, 0.5 + Math.abs(complexityScore) * 0.1);
  
  return {
    complexity,
    requiresFunctionCalling,
    confidence,
    detectedIntents: [...new Set(detectedIntents)]
  };
}

export function shouldUseCloudflareAI(analysis: QueryAnalysis): boolean {
  if (!process.env.ENABLE_CLOUDFLARE_AI || process.env.ENABLE_CLOUDFLARE_AI !== 'true') {
    return false;
  }
  
  return analysis.complexity === 'simple' && !analysis.requiresFunctionCalling;
}
