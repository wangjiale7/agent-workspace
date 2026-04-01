export default () => ({
  port: parseInt(process.env.PORT ?? '3001', 10),
  vllm: {
    baseUrl: process.env.VLLM_BASE_URL,
    apiKey: process.env.VLLM_API_KEY,
    modelId: process.env.VLLM_MODEL_ID ?? 'qwen122b-int4-vllm',
  },
  tavily: {
    apiKey: process.env.TAVILY_API_KEY,
  },
  firecrawl: {
    apiKey: process.env.FIRECRAWL_API_KEY,
  },
  redis: {
    host: process.env.REDIS_HOST ?? 'localhost',
    port: parseInt(process.env.REDIS_PORT ?? '6379', 10),
    password: process.env.REDIS_PASSWORD,
  },
});
