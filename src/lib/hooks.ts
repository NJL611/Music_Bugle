'use client'
import { useEffect, useState, useSyncExternalStore } from 'react';

// Client hooks: viewport breakpoint, and whether this reader needs cookie consent before third-party embeds.
// Consent is decided by time zone because articles are static: the server never sees the reader's country.

// EU/EEA, UK and Switzerland, incl. EU islands and outermost regions. UTC/Etc is what Tor and
// fingerprint-resisting browsers report; those readers get the consent buttons too.
const CONSENT_TIME_ZONE = /^(Europe\/|Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)|Asia\/(Nicosia|Famagusta)|America\/(Guadeloupe|Martinique|Cayenne|Marigot)|Indian\/(Reunion|Mayotte)|UTC$|GMT$|Etc\/)/;

const noSubscribe = () => () => {};

// null during SSR and hydration, so static HTML never guesses the region and mismatches.
export function useNeedsCookieConsent(): boolean | null {
    return useSyncExternalStore(
        noSubscribe,
        () => CONSENT_TIME_ZONE.test(Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''),
        () => null,
    );
}

type Breakpoint = 'small' | 'medium' | 'large';

const getBreakpoint = (width: number): Breakpoint => {
    if (width < 640) return 'small';
    if (width < 1024) return 'medium';
    return 'large';
};

export function useWindowUtils() {
    const [size, setSize] = useState<Breakpoint>('large');

    useEffect(() => {
        const handleResize = () => {
            setSize(getBreakpoint(window.innerWidth));
        };

        handleResize();
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    return size;
}

