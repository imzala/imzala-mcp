import { describe, test, expect, vi } from 'vitest';
import { formatDemandTimeline } from '../format.js';
import { createServer } from '../server.js';

// API 1.18.10: açıklama güncellemeleri (silme kapsamı, REJECTION_REOPENED olayı).

type PrivateServer = { _registeredTools: Record<string, { description?: string }> };

describe('sozlesme_audit REJECTION_REOPENED (1.18.10)', () => {
  test('Türkçe gösterilir, ham kod görünmez, önceki ret kaydının kaldığı söylenir', () => {
    const out = formatDemandTimeline({
      events: [{ id: 'e1', event_type: 'REJECTION_REOPENED', actor_label: null, ip_masked: null, comment_text: null, created_at: '2026-12-04T10:00:00Z' }],
    } as never);
    expect(out).toMatch(/aynı metinle yeniden imzaya gönderildi/);
    expect(out).toMatch(/önceki ret kaydı yerinde kalır/);
    expect(out).not.toContain('REJECTION_REOPENED');
    expect(out).not.toContain('—');
  });
});

describe('sozlesme_sil açıklaması (1.18.10)', () => {
  test('bağlı belge taleplerinin, toplanan belgelerin ve kimlik belgesi kopyalarının da silindiğini söyler', () => {
    const server = createServer({
      getAuthContext: () => ({ apiKey: 'imz_x' }),
      baseUrl: 'https://test-api.imzala.org',
      fetch: vi.fn() as unknown as typeof fetch,
    });
    const d = (server as unknown as PrivateServer)._registeredTools['sozlesme_sil'].description ?? '';
    expect(d).toMatch(/belge talepleri/);
    expect(d).toMatch(/toplanan belgeler/);
    expect(d).toMatch(/kimlik belgesi kopyaları/);
    expect(d).not.toContain('—');
  });
});
