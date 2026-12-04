import { describe, expect, it } from 'vitest';

import { withoutSiteAddress } from './sitePresentation';

describe('site address privacy', () => {
  it.each(['1114 Hays St', '1114 Hays Street'])(
    'withholds both street forms when the stored address is %s',
    (address) => {
      expect(withoutSiteAddress('A note for 1114 Hays St or 1114 HAYS STREET.', address))
        .toBe('A note for [address withheld] or [address withheld].');
    },
  );

  it('leaves standalone house numbers and longer words intact', () => {
    const text = 'At 1114, beside 21114 Hays St and 1114 Hays Streetcar Station.';
    expect(withoutSiteAddress(text, '1114 Hays St')).toBe(text);
  });
});
