import { TestBed } from '@angular/core/testing';
import { TelegramService } from './telegram.service';

const sdk = vi.hoisted(() => ({
  isTMA: vi.fn(),
  cleanup: vi.fn(),
  init: vi.fn(),
  restore: vi.fn(),
  raw: vi.fn(),
  ready: Object.assign(vi.fn(), { isAvailable: vi.fn() }),
  expand: Object.assign(vi.fn(), { isAvailable: vi.fn() }),
}));
vi.mock('@tma.js/sdk', () => ({
  isTMA: sdk.isTMA,
  init: sdk.init,
  initData: { restore: sdk.restore, raw: sdk.raw },
  miniApp: { ready: sdk.ready },
  viewport: { expand: sdk.expand },
}));

describe('Telegram startup', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    TestBed.configureTestingModule({});
    sdk.init.mockReturnValue(sdk.cleanup);
    sdk.isTMA.mockReturnValue(true);
    sdk.raw.mockReturnValue('signed-launch-data');
    sdk.ready.isAvailable.mockReturnValue(true);
    sdk.expand.isAvailable.mockReturnValue(true);
  });

  it('keeps ordinary browser sessions working without initializing Telegram', async () => {
    sdk.isTMA.mockReturnValue(false);
    const service = TestBed.inject(TelegramService);
    await service.initialize();
    expect(service.status()).toBe('browser');
    expect(sdk.init).not.toHaveBeenCalled();
  });

  it('initializes once, restores launch data, and disposes SDK listeners', async () => {
    const service = TestBed.inject(TelegramService);
    await Promise.all([service.initialize(), service.initialize()]);
    expect(sdk.init).toHaveBeenCalledTimes(1);
    expect(sdk.restore).toHaveBeenCalledOnce();
    expect(sdk.ready).toHaveBeenCalledOnce();
    expect(sdk.expand).toHaveBeenCalledOnce();
    expect(service.initData()).toBe('signed-launch-data');
    expect(service.status()).toBe('connected');
    TestBed.resetTestingModule();
    expect(sdk.cleanup).toHaveBeenCalledOnce();
  });

  it('skips methods unavailable in the Telegram client', async () => {
    sdk.expand.isAvailable.mockReturnValue(false);
    await TestBed.inject(TelegramService).initialize();
    expect(sdk.expand).not.toHaveBeenCalled();
    expect(sdk.ready).toHaveBeenCalledOnce();
  });

  it('handles SDK failures without breaking Angular startup', async () => {
    sdk.restore.mockImplementation(() => {
      throw new Error('Invalid launch data');
    });
    const service = TestBed.inject(TelegramService);
    await expect(service.initialize()).resolves.toBeUndefined();
    expect(service.status()).toBe('error');
    expect(service.initData()).toBe('');
    expect(service.error()).toContain('could not be initialized');
    expect(sdk.cleanup).toHaveBeenCalledOnce();
  });
});
