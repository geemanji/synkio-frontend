interface CloudflareAIResponse {
  response: string;
  model?: string;
  tokens?: {
    input: number;
    output: number;
  };
}

interface CloudflareAIOptions {
  model?: string;
  maxTokens?: number;
  temperature?: number;
}

export class CloudflareAIService {
  private accountId: string;
  private apiToken: string;
  private defaultModel: string;
  
  constructor() {
    this.accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '';
    this.apiToken = process.env.CLOUDFLARE_API_TOKEN || '';
    this.defaultModel = process.env.CLOUDFLARE_AI_MODEL || '@cf/meta/llama-3.2-3b-instruct';
    
    if (!this.accountId || !this.apiToken) {
      console.warn('Cloudflare AI credentials not configured. Falling back to OpenAI.');
    }
  }
  
  async generateResponse(
    messages: Array<{ role: string; content: string }>,
    options: CloudflareAIOptions = {}
  ): Promise<CloudflareAIResponse> {
    if (!this.accountId || !this.apiToken) {
      throw new Error('Cloudflare AI not configured');
    }
    
    const model = options.model || this.defaultModel;
    const maxTokens = options.maxTokens || 512;
    const temperature = options.temperature || 0.7;
    
    try {
      const response = await fetch(
        `https://api.cloudflare.com/client/v4/accounts/${this.accountId}/ai/run/${model}`,
        {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${this.apiToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            messages: messages.map(msg => ({
              role: msg.role,
              content: msg.content
            })),
            max_tokens: maxTokens,
            temperature: temperature,
          }),
        }
      );
      
      if (!response.ok) {
        const error = await response.text();
        throw new Error(`Cloudflare AI error: ${response.status} - ${error}`);
      }
      
      const data = await response.json();
      
      return {
        response: data.response || data.result?.response || '',
        model: model,
        tokens: data.tokens
      };
    } catch (error) {
      console.error('Cloudflare AI error:', error);
      throw error;
    }
  }
  
  isConfigured(): boolean {
    return !!(this.accountId && this.apiToken);
  }
}

export const cloudflareAI = new CloudflareAIService();
