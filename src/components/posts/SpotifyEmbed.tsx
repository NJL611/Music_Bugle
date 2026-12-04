"use client";
// Spotify player for article bodies (the `spotify` block). Loads on its own, except for readers who need
// cookie consent (European time zones): Spotify's embed sets a year-long sp_t cookie, so they get a button.

import { useState } from "react";
import { SPOTIFY_ID_REGEX } from "@/lib/constants";
import { useNeedsCookieConsent } from "@/lib/hooks";

export function parseSpotifyUrl(url: string): { kind: string; id: string } | null {
    const match = url.match(SPOTIFY_ID_REGEX);
    return match ? { kind: match[1], id: match[2] } : null;
}

export function SpotifyEmbed({ url }: { url: string }) {
    const needsConsent = useNeedsCookieConsent();
    const [clicked, setClicked] = useState(false);
    const parsed = parseSpotifyUrl(url);
    if (!parsed) return null;
    const { kind, id } = parsed;
    // Spotify's own compact sizes; every state uses them so the page never shifts as the player arrives.
    const height = kind === "track" || kind === "episode" ? 152 : 352;
    const open = clicked || needsConsent === false;

    return (
        <div className="my-6 max-w-[750px] mx-auto" style={{ height }}>
            {open ? (
                <iframe
                    src={`https://open.spotify.com/embed/${kind}/${id}`}
                    title="Spotify player"
                    allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
                    loading="lazy"
                    className="w-full h-full rounded-xl border-0"
                />
            ) : needsConsent ? (
                <div className="w-full h-full rounded-xl border border-gray-300 flex flex-col items-center justify-center text-center px-4">
                    <button
                        type="button"
                        onClick={() => setClicked(true)}
                        className="font-graphiknormal text-sm uppercase tracking-wide border border-gray-900 px-6 py-3 hover:bg-gray-900 hover:text-white transition-colors"
                    >
                        Load Spotify player
                    </button>
                    <p className="mt-3 text-xs text-gray-500 font-graphiklight">
                        Spotify sets its own cookies once loaded. Or{" "}
                        <a
                            href={`https://open.spotify.com/${kind}/${id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="underline"
                        >
                            open it in Spotify
                        </a>
                        .
                    </p>
                </div>
            ) : (
                <div aria-hidden className="w-full h-full rounded-xl bg-gray-100" />
            )}
        </div>
    );
}
