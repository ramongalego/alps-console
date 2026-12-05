import { renderHook, waitFor } from '@testing-library/react';
import { HttpResponse, graphql } from 'msw';
import { expect, it } from 'vitest';
import { LIST_DEVICES, type ListDevicesData, type ListDevicesVars } from '../api/operations';
import { cacheKey, getEntry } from '../data/cache';
import { server } from '../test/setup';
import { TenantProvider } from './TenantProvider';
import { useTenantQuery } from './useTenantQuery';

const endpoint = graphql.link('http://localhost:3000/graphql');

function pageWithDevice(serialNumber: string): ListDevicesData {
  return {
    listDevices: {
      pageInfo: { total_count: 2 },
      deviceList: [
        {
          id: serialNumber,
          serialNumber,
          modelMarketingName: 'Galaxy A15',
          brandName: 'Samsung',
          IMEIs: [{ imei: '356000000000000', isPrimary: true }],
          state: { id: 2, name: 'ACTIVE' },
          policy: { id: 'pol-1', name: 'Financing Baseline', color: '#2f8f4e' },
          lastCheckin: '2026-12-01T00:00:00.000Z',
        },
      ],
    },
  };
}

const shownSerial = (data: ListDevicesData | undefined) =>
  data?.listDevices.deviceList[0].serialNumber;

it('keeps the latest page when an older response arrives last', async () => {
  let releasePageOne = () => {};
  const pageOneHeld = new Promise<void>((resolve) => {
    releasePageOne = resolve;
  });

  server.use(
    endpoint.query('ListDevices', async ({ variables }) => {
      if (variables.page === 1) {
        await pageOneHeld;
        return HttpResponse.json({ data: pageWithDevice('SN-PAGE-1') });
      }
      return HttpResponse.json({ data: pageWithDevice('SN-PAGE-2') });
    }),
  );

  const { result, rerender } = renderHook(
    ({ page }) =>
      useTenantQuery<ListDevicesData, ListDevicesVars>(LIST_DEVICES, {
        variables: { page, pageSize: 1 },
        fetchFirst: true,
      }),
    { initialProps: { page: 1 }, wrapper: TenantProvider },
  );

  rerender({ page: 2 });
  await waitFor(() => expect(shownSerial(result.current.data)).toBe('SN-PAGE-2'));

  releasePageOne();
  const pageOneKey = cacheKey(LIST_DEVICES, { tenantId: 'tenant-alpha', page: 1, pageSize: 1 });
  await waitFor(() => expect(getEntry(pageOneKey)?.data).toBeDefined());

  expect(shownSerial(result.current.data)).toBe('SN-PAGE-2');
});
