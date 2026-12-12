'use client';
import { useState } from 'react';
import Link from '@/components/ui/Link';
import { useRouter } from 'next/navigation';
import { LogoIcon, SearchIcon, HamburgerIcon } from '@/components/ui/Icons';
import { Button } from '@/components/ui/Primitives';
import { useWindowUtils } from '@/lib/hooks';
import { GENRE_NAV_ITEMS, NAV_ITEMS, SUPPORT_PAYMENTS_ENABLED } from '@/lib/constants';

// Site header: logo, section links, search, Support/Contact buttons, the compact-screen menu, and the black genre bar.
// Client component (search state, menu toggle); the Support button only shows while payments are enabled.

/** `genre` is the slug to underline in the genre bar; only /genre/<slug> passes it. */
export default function Nav({ genre }: { genre?: string }) {
  const size = useWindowUtils();
  const isCompact = size === 'small' || size === 'medium';
  const [query, setQuery] = useState('');
  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const router = useRouter();

  const handleSearchChange = (e: any) => {
    setQuery(e.target.value);
  };

  const handleSearchSubmit = (e: any) => {
    e.preventDefault();
    router.push(`/search?search=${query}`);
    setIsMenuOpen(false);
  };

  const toggleSearch = () => {
    setIsSearchVisible(!isSearchVisible);
  };

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  return (
    <div className='flex flex-col w-full relative'>
      <div className='relative px-4 md:px-8 2xl:px-64 w-full h-[48px] flex flex-row justify-center lg:justify-between items-center z-20 bg-white'>
        <div className={`${isCompact ? 'absolute transform -translate-x-1/2 left-1/2' : 'w-fit'}`}>
          <Link href='/' aria-label='Home'>
            <LogoIcon />
          </Link>
        </div>
        {isCompact &&
          <div className='ml-auto cursor-pointer w-fit' onClick={toggleMenu}>
            <HamburgerIcon />
          </div>
        }
        <div className='flex-row items-center hidden gap-8 bg-transparent lg:flex px-4'>
          {NAV_ITEMS.map(item => (
            <Link href={item.link} key={item.label} className='whitespace-nowrap font-light text-theme-text transition-all hover:text-theme-red cursor-pointer'>
              {item.label}
            </Link>
          ))}
        </div>
        <div className='flex-row items-center justify-center hidden gap-4 lg:flex'>
          <div onClick={toggleSearch} className="cursor-pointer">
            <SearchIcon />
          </div>
          {SUPPORT_PAYMENTS_ENABLED && <Button text='Support' href='/support' className='bg-theme-button text-white py-1.5! px-4!' />}
          <Button text='Contact' href='/contact' className='bg-theme-button text-white py-1.5! px-4!' />
        </div>
      </div>

      {/* Mobile Menu */}
      {isCompact && (
        <div className={`absolute top-[48px] left-0 w-full bg-white z-50 shadow-md flex flex-col items-center py-6 gap-6 border-t border-gray-100 transition-all duration-300 ease-in-out origin-top ${isMenuOpen ? 'opacity-100 translate-y-0 visible' : 'opacity-0 -translate-y-4 invisible pointer-events-none'}`}>
          <form onSubmit={handleSearchSubmit} className="flex flex-row items-center relative w-3/4">
            <input
              type="text"
              placeholder="Search"
              value={query}
              onChange={handleSearchChange}
              className="border w-full border-gray-300 bg-white h-10 px-5 rounded-lg text-sm focus:outline-none"
            />
          </form>

          <div className="flex flex-col gap-4 items-center">
            {NAV_ITEMS.map(item => (
              <Link
                href={item.link}
                key={item.label}
                className='text-lg font-light text-theme-text hover:text-theme-red'
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="flex flex-col gap-3 w-3/4">
            {SUPPORT_PAYMENTS_ENABLED && <Button text='Support' href='/support' className="bg-theme-button text-white w-full" />}
            <Button text='Contact' href='/contact' className="bg-theme-button text-white w-full" />
          </div>
        </div>
      )}

      {isSearchVisible && (
        <div className={'px-8 py-2 flex-row items-center justify-center hidden gap-4 lg:flex w-full'}>
          <form onSubmit={handleSearchSubmit} className="flex flex-row items-center relative w-full">
            <input
              type="text"
              placeholder="Search"
              value={query}
              onChange={handleSearchChange}
              className="border w-full border-gray-300 bg-white h-10 px-5 pr-16 rounded-lg text-sm focus:outline-none"
            />
          </form>
        </div>
      )}
      {/* On the black band the accent is #E58A8B, not theme-red, which fails contrast there. */}
      <nav aria-label='Genres' className='bg-theme-dark border-b border-[#3A3737]'>
        <ul className='w-full mx-auto px-8 2xl:px-64 flex gap-7 overflow-x-auto whitespace-nowrap'>
          {GENRE_NAV_ITEMS.map(item => {
            const active = item.slug === genre;
            return (
              <li key={item.slug} className='flex-none'>
                <Link
                  href={`/genre/${item.slug}`}
                  aria-current={active ? 'page' : undefined}
                  className={`inline-flex min-h-11 items-center border-y-2 text-sm transition-colors ${
                    active
                      ? 'border-t-transparent border-b-[#E58A8B] font-graphiknormal text-white'
                      : 'border-transparent text-[#B5B0B0] hover:text-white'
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
