import { ChatService } from './chat.service';

const makeRedisMock = (stored: string | null = null) => ({
  get: jest.fn().mockResolvedValue(stored),
  setex: jest.fn().mockResolvedValue('OK'),
});

describe('ChatService — Redis 会话管理', () => {
  it('session 不存在时返回空数组', async () => {
    const redis = makeRedisMock(null); // Redis 返回 null = key 不存在
    const service = new ChatService(redis as any);
    expect(await service.getHistory('new-session')).toEqual([]);
  });

  it('session 存在时返回解析的历史', async () => {
    const history = [{ role: 'user', content: '你好' }];
    const redis = makeRedisMock(JSON.stringify(history));
    const service = new ChatService(redis as any);
    const result = await service.getHistory('existing');
    expect(result).toEqual(history);
  });

  it('sliding window：超过 10 条时只返回最近 10 条', async () => {
    const history = Array.from({ length: 15 }, (_, i) => ({
      role: 'user' as const,
      content: `消息${i}`,
    }));
    const redis = makeRedisMock(JSON.stringify(history));
    const service = new ChatService(redis as any);
    const result = await service.getHistory('s');
    expect(result).toHaveLength(10);
    expect(result[0].content).toBe('消息5'); // 第 6-15 条
  });

  it('Redis 故障时降级返回空数组，不抛出异常', async () => {
    const redis = {
      get: jest.fn().mockRejectedValue(new Error('ECONNREFUSED')),
    };
    const service = new ChatService(redis as any);
    await expect(service.getHistory('s')).resolves.toEqual([]);
  });

  it('appendHistory Redis 故障时静默失败，不抛出异常', async () => {
    const redis = {
      get: jest.fn().mockRejectedValue(new Error('ECONNREFUSED')),
      setex: jest.fn(),
    };
    const service = new ChatService(redis as any);
    await expect(
      service.appendHistory('s', '问', '答'),
    ).resolves.toBeUndefined();
  });
});
