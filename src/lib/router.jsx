'use client';

import { useCallback, useEffect } from 'react';
import NextLink from 'next/link';
import {
  useParams as useNextParams,
  usePathname,
  useRouter,
  useSearchParams as useNextSearchParams,
} from 'next/navigation';

function withFrom(to, state) {
  if (!state?.from || typeof to !== 'string') return to;
  if (to.includes('from=')) return to;
  const [path, hash = ''] = to.split('#');
  const sep = path.includes('?') ? '&' : '?';
  const next = `${path}${sep}from=${encodeURIComponent(state.from)}`;
  return hash ? `${next}#${hash}` : next;
}

export function Link({ to, href, state, children, ...rest }) {
  const url = withFrom(href || to || '/', state);
  return (
    <NextLink href={url} {...rest}>
      {children}
    </NextLink>
  );
}

export function NavLink({ to, href, end = false, className, children, ...rest }) {
  const pathname = usePathname() || '/';
  const searchParams = useNextSearchParams();
  const target = String(href || to || '/');
  const [path, query = ''] = target.split('?');

  let isActive = false;
  if (query) {
    const expected = new URLSearchParams(query);
    isActive =
      pathname === path &&
      [...expected.entries()].every(([key, value]) => searchParams.get(key) === value);
  } else if (end || path === '/') {
    isActive = pathname === path;
  } else {
    isActive = pathname === path || pathname.startsWith(`${path}/`);
  }

  const resolvedClass = typeof className === 'function' ? className({ isActive }) : className;

  return (
    <NextLink href={target} className={resolvedClass} aria-current={isActive ? 'page' : undefined} {...rest}>
      {children}
    </NextLink>
  );
}

export function Navigate({ to, replace = true, state }) {
  const router = useRouter();
  const url = withFrom(typeof to === 'string' ? to : '/', state);

  useEffect(() => {
    if (replace) router.replace(url);
    else router.push(url);
  }, [replace, router, url]);

  return null;
}

export function useNavigate() {
  const router = useRouter();

  return useCallback(
    (to, options = {}) => {
      if (options.state?.order && typeof window !== 'undefined') {
        sessionStorage.setItem('ma_last_order', JSON.stringify(options.state.order));
      }
      const url = withFrom(to, options.state);
      if (options.replace) router.replace(url);
      else router.push(url);
    },
    [router]
  );
}

export function useParams() {
  return useNextParams();
}

export function useLocation() {
  const pathname = usePathname() || '/';
  const searchParams = useNextSearchParams();
  const from = searchParams.get('from') || undefined;
  const search = searchParams.toString();

  return {
    pathname,
    search: search ? `?${search}` : '',
    hash: '',
    state: from ? { from } : null,
    key: 'default',
  };
}

export function useSearchParams() {
  const router = useRouter();
  const pathname = usePathname() || '/';
  const searchParams = useNextSearchParams();

  const setSearchParams = useCallback(
    (next) => {
      let params;
      if (typeof next === 'function') {
        params = next(new URLSearchParams(searchParams.toString()));
      } else if (next instanceof URLSearchParams) {
        params = next;
      } else if (next && typeof next === 'object') {
        params = new URLSearchParams();
        Object.entries(next).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params.set(key, String(value));
          }
        });
      } else {
        params = new URLSearchParams();
      }

      const qs = params.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams]
  );

  return [searchParams, setSearchParams];
}
