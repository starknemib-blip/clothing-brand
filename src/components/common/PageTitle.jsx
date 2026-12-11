'use client';

import { Link } from '@/lib/router';

export default function PageTitle({ title, breadcrumb }) {
  return (
    <div className="page-title-area">
      <div className="container-xton flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <h2 className="font-heading text-[24px] sm:text-[26px] font-bold text-black m-0">
          {title}
        </h2>
        <ul className="flex items-center flex-wrap gap-0 text-[15px] font-semibold">
          <li>
            <Link to="/" className="text-black hover:text-[#f53f85] transition-colors">
              Home
            </Link>
          </li>
          <li className="relative pl-5 ml-3 text-[#f53f85] before:content-[''] before:absolute before:left-1.5 before:top-1/2 before:-translate-y-1/2 before:w-[1px] before:h-3 before:bg-[#777777]">
            {breadcrumb || title}
          </li>
        </ul>
      </div>
    </div>
  );
}
